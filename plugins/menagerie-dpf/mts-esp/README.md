# MTS-ESP client

ODDSound's MTS-ESP client library (`libMTSClient.h`, `libMTSClient.cpp`), as published at
https://github.com/ODDSound/MTS-ESP under the permissive licence in each file's header, and as Vane carries it
(`Libs/MTS-ESP`). Menagerie's plugin and app compile it in (`MENAGERIE_MTS`), so they follow whatever tuning an
MTS-ESP master (ODDSound's MTS-ESP Mini or Master, or any other master) sets, note by note and channel by channel.

It links nothing at build time: at run time it looks for the library a master installs
(`/Library/Application Support/MTS-ESP/libMTS.dylib` on the Mac, `/usr/local/lib/libMTS.so` on Linux,
`Program Files\Common Files\MTS-ESP\LIBMTS.dll` on Windows). With no master, Menagerie plays its own tuning.
A sandboxed AUv3 (the iPad's) cannot reach a master; there it plays its own tuning only.
