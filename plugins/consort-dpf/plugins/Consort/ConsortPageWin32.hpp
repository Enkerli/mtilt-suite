/*
 * Consort's page on Windows: the same class as ConsortPage.hpp's (X11), with
 * DPF's web view (WebView2, through choc) and Win32 windows. From Twirl's
 * TwirlPageWin32.hpp (twirl-dpf), which proved the route; GloriArp and the
 * Take Player use it too.
 *
 * The plugin starts a page when its window opens and lets it go when it
 * closes; the clip plays on, being the plugin's. The page runs in a hidden
 * window of its own, moved into the UI's window (SetParent) and back out
 * before that closes.
 *
 * One thread does everything that touches the web view: creating it, pumping
 * its messages (WebView2 runs on a thread with a message loop), running
 * JavaScript, resizing, destroying. Moving the window in and out happens on
 * the caller's thread; Windows sends the moves' messages to the page's
 * thread and waits for them, so that thread never blocks on a lock the
 * caller may hold (fMoveMutex is only tried there, never waited for).
 *
 * Saving and opening use the common file dialogs, each on a thread of its
 * own, as the Linux build's zenity does: the call returns at once.
 */

#ifndef CONSORT_PAGE_WIN32_HPP_INCLUDED
#define CONSORT_PAGE_WIN32_HPP_INCLUDED

#include "DistrhoUtils.hpp"
#include "extra/String.hpp"

#define DISTRHO_WEB_VIEW_HPP_INCLUDED
#define WEB_VIEW_NAMESPACE DISTRHO_NAMESPACE
#define WEB_VIEW_DISTRHO_NAMESPACE
START_NAMESPACE_DISTRHO
#include "extra/WebViewImpl.hpp"
END_NAMESPACE_DISTRHO

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#include <windows.h>
#include <commdlg.h>   // GetSaveFileNameW, GetOpenFileNameW (comdlg32)
#include <psapi.h>     // PROCESS_MEMORY_COUNTERS (K32GetProcessMemoryInfo is kernel32's)

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <functional>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

START_NAMESPACE_DISTRHO

class ConsortPage
{
public:
    struct Listener {
        virtual ~Listener() {}
        /** A message from the page ("enkerli {…}"), on the page's thread. */
        virtual void pageMessage(char* msg) = 0;
        /** Every 10 ms on the page's thread, once the page is up. */
        virtual void pageIdle() = 0;
    };

    static constexpr uint kWidth = 980, kHeight = 760;

    ConsortPage(Listener& listener) : fListener(listener) {}

    ~ConsortPage()
    {
        fQuit = true;
        if (fThread.joinable())
            fThread.join();
    }

    /** Start the page (once). `js` runs before the page's own. */
    void start(const char* const url, const std::string& js = std::string())
    {
        if (fThread.joinable())
            return;
        fUrl = url;
        fInitialJS = js;
        fThread = std::thread([this] { run(); });
    }

    bool ready() const noexcept { return fReady.load(); }

    /** Run some JavaScript in the page (any thread; run on the page's). */
    void evaluate(const std::string& js)
    {
        const std::lock_guard<std::mutex> lock(fJSMutex);
        fJS.push_back(js);
    }

    /** Show the page in `window` (the UI's, an HWND), at its size. */
    void attach(const uintptr_t window, const uint width, const uint height)
    {
        const std::lock_guard<std::mutex> lock(fMoveMutex);
        fTarget = window;
        fWidth = width;
        fHeight = height;
        fResize = true;
        if (const HWND page = fPageWindow.load())
            moveTo(page, reinterpret_cast<HWND>(window), width, height);
    }

    /** Take the page back from the UI's window; done when this returns. */
    void detach()
    {
        const std::lock_guard<std::mutex> lock(fMoveMutex);
        if (const HWND page = fPageWindow.load())
            if (fTarget != 0)
                moveTo(page, fHidden.load(), fWidth, fHeight);
        fTarget = 0;
    }

    void resize(const uint width, const uint height)
    {
        fWidth = width;
        fHeight = height;
        fResize = true;
    }

    /** Save through the common Save dialog, starting in Documents\Consort. Returns at once. */
    void saveFile(const std::string& name, const std::vector<uint8_t>& bytes)
    {
        std::thread([name, bytes] {
            const std::wstring dir = defaultDir();
            CreateDirectoryW(dir.c_str(), nullptr);   // fine if it is already there
            wchar_t file[MAX_PATH * 4] = {};
            const std::wstring wname = widen(name);
            wcsncpy(file, wname.c_str(), MAX_PATH * 4 - 1);
            const std::wstring ext = extensionOf(wname);
            const std::wstring filter = filterFor(ext.empty() ? std::string() : "*" + narrow(ext));
            OPENFILENAMEW ofn = {};
            ofn.lStructSize = sizeof ofn;
            ofn.lpstrFilter = filter.c_str();
            ofn.lpstrFile = file;
            ofn.nMaxFile = MAX_PATH * 4;
            ofn.lpstrInitialDir = dir.c_str();
            ofn.lpstrDefExt = ext.empty() ? nullptr : ext.c_str() + 1;   // without its dot
            ofn.Flags = OFN_OVERWRITEPROMPT | OFN_PATHMUSTEXIST | OFN_NOCHANGEDIR;
            if (! GetSaveFileNameW(&ofn))
                return;   // cancelled
            if (FILE* const f = _wfopen(file, L"wb"))
            {
                std::fwrite(bytes.data(), 1, bytes.size(), f);
                std::fclose(f);
            }
        }).detach();
    }

    /** Open through the common Open dialog; `done` gets the file (on another thread), not called on cancel. */
    void openFile(const std::string& patterns, std::function<void(const std::string&, const std::vector<uint8_t>&)> done)
    {
        std::thread([patterns, done] {
            const std::wstring dir = defaultDir();
            const std::wstring filter = filterFor(patterns);
            wchar_t file[MAX_PATH * 4] = {};
            OPENFILENAMEW ofn = {};
            ofn.lStructSize = sizeof ofn;
            ofn.lpstrFilter = filter.c_str();
            ofn.lpstrFile = file;
            ofn.nMaxFile = MAX_PATH * 4;
            ofn.lpstrInitialDir = dir.c_str();
            ofn.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST | OFN_NOCHANGEDIR;
            if (! GetOpenFileNameW(&ofn))
                return;   // cancelled
            std::vector<uint8_t> bytes;
            if (FILE* const f = _wfopen(file, L"rb"))
            {
                uint8_t buf[65536];
                size_t n;
                while ((n = std::fread(buf, 1, sizeof buf, f)) > 0)
                    bytes.insert(bytes.end(), buf, buf + n);
                std::fclose(f);
            }
            const std::wstring path(file);
            const size_t slash = path.find_last_of(L"\\/");
            done(narrow(slash == std::wstring::npos ? path : path.substr(slash + 1)), bytes);
        }).detach();
    }

private:
    Listener& fListener;
    String fUrl;
    std::string fInitialJS;      // before the page's own
    std::thread fThread;
    std::atomic<bool> fQuit { false }, fReady { false }, fResize { false };
    std::atomic<uint> fWidth { kWidth }, fHeight { kHeight };

    std::mutex fJSMutex;
    std::vector<std::string> fJS;

    std::mutex fMoveMutex;                     // around moving the page's window (callers; tried only on the page's thread)
    std::atomic<HWND> fHidden { nullptr };     // the window it lives in when no UI holds it
    std::atomic<HWND> fPageWindow { nullptr }; // the web view's own window
    uintptr_t fTarget = 0;                     // the UI's window, while one is open

    static std::wstring widen(const std::string& s)
    {
        if (s.empty())
            return std::wstring();
        const int n = MultiByteToWideChar(CP_UTF8, 0, s.data(), static_cast<int>(s.size()), nullptr, 0);
        std::wstring w(static_cast<size_t>(n), L'\0');
        MultiByteToWideChar(CP_UTF8, 0, s.data(), static_cast<int>(s.size()), &w[0], n);
        return w;
    }

    static std::string narrow(const std::wstring& w)
    {
        if (w.empty())
            return std::string();
        const int n = WideCharToMultiByte(CP_UTF8, 0, w.data(), static_cast<int>(w.size()), nullptr, 0, nullptr, nullptr);
        std::string s(static_cast<size_t>(n), '\0');
        WideCharToMultiByte(CP_UTF8, 0, w.data(), static_cast<int>(w.size()), &s[0], n, nullptr, nullptr);
        return s;
    }

    /** ".mid" from "take.mid", or "". */
    static std::wstring extensionOf(const std::wstring& name)
    {
        const size_t dot = name.find_last_of(L'.');
        return dot == std::wstring::npos || dot == 0 ? std::wstring() : name.substr(dot);
    }

    /** Documents\Consort (as the Linux build's ~/Documents/Consort). */
    static std::wstring defaultDir()
    {
        wchar_t buf[MAX_PATH] = {};
        const DWORD n = GetEnvironmentVariableW(L"USERPROFILE", buf, MAX_PATH);
        const std::wstring home = n > 0 && n < MAX_PATH ? std::wstring(buf, n) : std::wstring(L"C:\\");
        return home + L"\\Documents\\Consort";
    }

    /** A dialog filter from "*.mid;*.midi" (or ", " between them): those, then every file. Its nulls are part of it. */
    static std::wstring filterFor(const std::string& patterns)
    {
        std::string list;
        for (char c : patterns)
        {
            if (c == ',' || c == ' ')
                c = ';';
            if (c == ';' && (list.empty() || list.back() == ';'))
                continue;
            list += c;
        }
        while (! list.empty() && list.back() == ';')
            list.pop_back();
        std::wstring f;
        if (! list.empty() && list != "*" && list != "*.*")
        {
            const std::wstring w = widen(list);
            f += w + L" files";
            f.push_back(L'\0');
            f += w;
            f.push_back(L'\0');
        }
        f += L"All files";
        f.push_back(L'\0');
        f += L"*.*";
        f.push_back(L'\0');
        f.push_back(L'\0');
        return f;
    }

    /** An environment variable set (or added to) while in scope, then put back. */
    struct EnvFor {
        const wchar_t* const name;
        bool had;
        std::wstring was;

        EnvFor(const wchar_t* const n, const wchar_t* const value) : name(n)
        {
            wchar_t buf[4096];
            const DWORD len = GetEnvironmentVariableW(name, buf, 4096);
            had = len > 0 && len < 4096;
            was = had ? std::wstring(buf, len) : std::wstring();
            const std::wstring now = had ? was + L" " + value : std::wstring(value);
            SetEnvironmentVariableW(name, now.c_str());
        }

        ~EnvFor()
        {
            SetEnvironmentVariableW(name, had ? was.c_str() : nullptr);
        }
    };

    static void messageCallback(void* const arg, char* const msg)
    {
        // A press giving the page the keyboard is DPF's X11 affair (patch
        // 0003); WebView2 takes the keyboard on a click by itself.
        if (std::strcmp(msg, "__dpf_focus") == 0)
            return;
        static_cast<ConsortPage*>(arg)->fListener.pageMessage(msg);
    }

    // On the caller's thread. The page's thread answers the messages this sends.
    static void moveTo(const HWND page, const HWND parent, const uint width, const uint height)
    {
        if (parent == nullptr)
            return;
        SetParent(page, parent);
        SetWindowPos(page, nullptr, 0, 0, static_cast<int>(width), static_cast<int>(height),
                     SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED | SWP_SHOWWINDOW);
    }

    static void pump()
    {
        MSG msg;
        while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE))
        {
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }

    void run()
    {
        // A plain window, never shown, off the taskbar and Alt-Tab.
        const HWND hidden = CreateWindowExW(WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE, L"STATIC", L"Consort",
                                            WS_POPUP | WS_CLIPCHILDREN, 0, 0, kWidth, kHeight,
                                            nullptr, nullptr, GetModuleHandleW(nullptr), nullptr);
        if (hidden == nullptr)
        {
            d_stderr("consort: no window for the page");
            return;
        }
        fHidden = hidden;

        // The page's DPF backend (bridge.js).
        WebViewOptions options(messageCallback, this);
        const std::string initialJS = std::string()
            + "window.__ENKERLI__ = { framework: 'dpf', post: function(s){ postMessage(s) } };"
            + fInitialJS;
        options.initialJS = initialJS.c_str();

        // Read by WebView2 when its browser starts (in webViewCreate), set
        // for that alone and put back, as Twirl's: the page's previews may
        // sound before a click, and its timers keep going while its window
        // is covered.
        WebViewHandle webview;
        {
            const EnvFor flags(L"WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
                               L"--autoplay-policy=no-user-gesture-required"
                               L" --disable-background-timer-throttling"
                               L" --disable-backgrounding-occluded-windows"
                               L" --disable-renderer-backgrounding");
            webview = webViewCreate(fUrl, reinterpret_cast<uintptr_t>(hidden), kWidth, kHeight, 1.0, options);
        }
        if (webview == nullptr)
        {
            d_stderr("consort: the page didn't start (is the WebView2 Runtime installed?)");
            fHidden = nullptr;
            DestroyWindow(hidden);
            return;
        }

        // The web view's own window, which DPF has put inside the hidden one;
        // into the UI's at once if one opened while it was starting.
        if (const HWND page = GetWindow(hidden, GW_CHILD))
        {
            while (! fQuit)
            {
                if (fMoveMutex.try_lock())
                {
                    fPageWindow = page;
                    if (fTarget != 0)
                        moveTo(page, reinterpret_cast<HWND>(fTarget), fWidth, fHeight);
                    fMoveMutex.unlock();
                    break;
                }
                pump();
                std::this_thread::sleep_for(std::chrono::milliseconds(1));
            }
        }
        fReady = true;

        while (! fQuit)
        {
            pump();
            webViewIdle(webview);

            std::vector<std::string> js;
            {
                const std::lock_guard<std::mutex> lock(fJSMutex);
                js.swap(fJS);
            }
            for (const std::string& s : js)
                webViewEvaluateJS(webview, s.c_str());

            if (fResize.exchange(false))
                webViewResize(webview, fWidth, fHeight, 1.0);

            fListener.pageIdle();
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        }

        fReady = false;
        // Out of any UI window first (a UI still open would otherwise keep it).
        for (;;)
        {
            if (fMoveMutex.try_lock())
            {
                if (const HWND page = fPageWindow.exchange(nullptr))
                    if (GetParent(page) != hidden)
                        SetParent(page, hidden);
                fTarget = 0;
                fMoveMutex.unlock();
                break;
            }
            pump();
            std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
        webViewDestroy(webview);
        fHidden = nullptr;
        DestroyWindow(hidden);
        pump();
    }
};

/** The process's working set in MB, or -1. */
inline double consortMemoryMB()
{
    PROCESS_MEMORY_COUNTERS pmc = {};
    pmc.cb = sizeof pmc;
    if (K32GetProcessMemoryInfo(GetCurrentProcess(), &pmc, sizeof pmc))
        return static_cast<double>(pmc.WorkingSetSize) / (1024.0 * 1024.0);
    return -1.0;
}

inline bool consortIsStandaloneApp() { return false; }

END_NAMESPACE_DISTRHO

#endif // CONSORT_PAGE_WIN32_HPP_INCLUDED
