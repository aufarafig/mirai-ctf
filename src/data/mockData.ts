export type Difficulty = "EASY" | "MEDIUM" | "HARD" | "INSANE";

export const DIFFICULTY_META: Record<
  Difficulty,
  { color: string; bgLight: string; ring: string; pips: number; label: string }
> = {
  EASY: {
    color: "#2ECC71",
    bgLight: "rgba(46, 204, 113, 0.16)",
    ring: "#86EFAC",
    pips: 1,
    label: "EASY",
  },
  MEDIUM: {
    color: "#38BDF8",
    bgLight: "rgba(56, 189, 248, 0.16)",
    ring: "#7DD3FC",
    pips: 2,
    label: "MEDIUM",
  },
  HARD: {
    color: "#F59E0B",
    bgLight: "rgba(245, 158, 11, 0.16)",
    ring: "#FCD34D",
    pips: 3,
    label: "HARD",
  },
  INSANE: {
    color: "#F43F5E",
    bgLight: "rgba(244, 63, 94, 0.18)",
    ring: "#FDA4AF",
    pips: 4,
    label: "INSANE",
  },
};

export type ChallengeCategory =
  | "All"
  | "Web"
  | "Crypto"
  | "Pwn"
  | "Rev"
  | "Forensics"
  | "Misc";

export interface ChallengeAttachment {
  name: string;
  size: string;
}

export interface ChallengeSolver {
  rank: number;
  username: string;
  solvedAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  category: Exclude<ChallengeCategory, "All">;
  difficulty: Difficulty;
  points: number;
  author: string;
  tags: string[];
  description: string;
  connection?: string;
  attachments: ChallengeAttachment[];
  flag: string;
  solvesCount: number;
  solvers: ChallengeSolver[];
  aiHint: string;
  initialSolved?: boolean;
}

export const CHALLENGES: Challenge[] = [
  {
    id: "migurimental",
    title: "Migurimental",
    category: "Web",
    difficulty: "MEDIUM",
    points: 200,
    author: "shio_rhythm",
    tags: ["SSRF", "Node.js", "Proxy"],
    description:
      "Migu built a music-sheet previewer for her Virtual Singer fanclub. The internal renderer fetches cover art URLs from a backend worker, but rumor says there is an unauthenticated admin endpoint listening on loopback.\n\nInspect the request parser and bypass the hostname allowlist to read `/internal/flag`.",
    connection: "https://migurimental.miraictf.local:8443",
    attachments: [{ name: "migurimental-src.tar.gz", size: "1.4 MB" }],
    flag: "mirai{rhythm_ssrf_loopback_byp4ss}",
    solvesCount: 42,
    solvers: [
      { rank: 1, username: "KanonSec", solvedAt: "00:14:22" },
      { rank: 2, username: "N25_Nightcord", solvedAt: "00:19:05" },
      { rank: 3, username: "ProjectZeroJP", solvedAt: "00:26:41" },
      { rank: 4, username: "RazaCTF", solvedAt: "00:41:18" },
      { rank: 5, username: "VividSquad", solvedAt: "00:53:09" },
    ],
    aiHint:
      "Perhatikan bagaimana URL parser Node.js (WHATWG URL vs url.parse) menangani IPv6 loopback atau DNS rebinding / octal IP notation.",
    initialSolved: true,
  },
  {
    id: "pastel-rsa",
    title: "Pastel Padding Oracle",
    category: "Crypto",
    difficulty: "EASY",
    points: 50,
    author: "kuro_math",
    tags: ["RSA", "Small-e", "CRT"],
    description:
      "Our idol ticketing service broadcasts encrypted VIP passes using textbook RSA with `e = 3` and three different public moduli. Recover the plaintext ticket code.",
    connection: "nc crypto.miraictf.local 13371",
    attachments: [
      { name: "chall.py", size: "3.2 KB" },
      { name: "output.txt", size: "4.8 KB" },
    ],
    flag: "mirai{hastad_broadcast_e3_ez}",
    solvesCount: 118,
    solvers: [
      { rank: 1, username: "N25_Nightcord", solvedAt: "00:04:11" },
      { rank: 2, username: "KanonSec", solvedAt: "00:05:38" },
      { rank: 3, username: "LeoNeedShell", solvedAt: "00:07:12" },
      { rank: 4, username: "Wonderlands", solvedAt: "00:11:44" },
    ],
    aiHint:
      "Ketika pesan yang sama dienkripsi dengan `e = 3` menggunakan 3 modulus berbeda (N1, N2, N3), kamu bisa memakai Chinese Remainder Theorem (Hastad's Broadcast Attack) lalu mengambil akar pangkat 3.",
  },
  {
    id: "stage-overflow",
    title: "Encore Stack",
    category: "Pwn",
    difficulty: "HARD",
    points: 396,
    author: "bin_akito",
    tags: ["x86_64", "ROP", "ret2libc"],
    description:
      "The concert lighting controller reads setlist notes into a fixed stack buffer without bounds checking. ASLR and NX are enabled, no PIE. Leak libc and pop a shell to claim the backstage pass.",
    connection: "nc pwn.miraictf.local 31337",
    attachments: [
      { name: "encore_stack", size: "18.4 KB" },
      { name: "libc.so.6", size: "2.1 MB" },
    ],
    flag: "mirai{rop_chain_encore_sh3ll}",
    solvesCount: 17,
    solvers: [
      { rank: 1, username: "ProjectZeroJP", solvedAt: "00:38:10" },
      { rank: 2, username: "KanonSec", solvedAt: "00:49:52" },
      { rank: 3, username: "RazaCTF", solvedAt: "01:12:04" },
    ],
    aiHint:
      "Karena PIE mati, kamu bisa memakai gadget `pop rdi; ret` dari binary utama untuk memanggil `puts@plt(puts@got)` dan membocorkan alamat libc sebelum kembali ke `main`.",
  },
  {
    id: "beatmap-vm",
    title: "Beatmap VM",
    category: "Rev",
    difficulty: "HARD",
    points: 420,
    author: "rev_mizuki",
    tags: ["Custom VM", "Bytecode", "Z3"],
    description:
      "This rhythm-game chart validator embeds a tiny 8-register bytecode VM to verify combo keys. Reverse the opcode table and reconstruct the valid 28-character license key.",
    attachments: [{ name: "beatmap_validator.tar.gz", size: "412 KB" }],
    flag: "mirai{vm_opcodes_synced_100}",
    solvesCount: 14,
    solvers: [
      { rank: 1, username: "N25_Nightcord", solvedAt: "00:44:19" },
      { rank: 2, username: "ProjectZeroJP", solvedAt: "00:58:02" },
      { rank: 3, username: "VividSquad", solvedAt: "01:24:31" },
    ],
    aiHint:
      "Cari jump table di fungsi dispatcher VM (biasanya switch-case besar). Dump bytecode array-nya dan tulis disassembler Python sederhana atau modelkan constraint-nya dengan Z3.",
  },
  {
    id: "sekai-pcap",
    title: "Echoes in the Wire",
    category: "Forensics",
    difficulty: "EASY",
    points: 100,
    author: "net_haruka",
    tags: ["PCAP", "DNS Exfil", "Wireshark"],
    description:
      "During rehearsal, our telemetry sensor recorded unusual outbound DNS queries to an unknown subdomain. Reassemble the exfiltrated payload from the capture.",
    attachments: [{ name: "rehearsal_capture.pcapng", size: "3.7 MB" }],
    flag: "mirai{dns_tunnel_hex_decoded}",
    solvesCount: 84,
    solvers: [
      { rank: 1, username: "LeoNeedShell", solvedAt: "00:08:50" },
      { rank: 2, username: "RazaCTF", solvedAt: "00:10:15" },
      { rank: 3, username: "KanonSec", solvedAt: "00:12:03" },
    ],
    aiHint:
      "Filter `dns` di Wireshark atau pakai `tshark -T fields -e dns.qry.name` untuk mengekstrak label subdomain hex/base32 lalu gabungkan secara berurutan.",
  },
  {
    id: "jwt-melody",
    title: "Harmonic JWT",
    category: "Web",
    difficulty: "EASY",
    points: 120,
    author: "shio_rhythm",
    tags: ["JWT", "KID Injection", "Auth"],
    description:
      "The Mirai Merch Store issues stateless session tokens signed with HS256. Check how the `kid` header parameter is resolved when verifying signatures.",
    connection: "https://jwt-melody.miraictf.local",
    attachments: [{ name: "server.js", size: "5.1 KB" }],
    flag: "mirai{jwt_kid_dev_null_empty_key}",
    solvesCount: 76,
    solvers: [
      { rank: 1, username: "VividSquad", solvedAt: "00:09:40" },
      { rank: 2, username: "KanonSec", solvedAt: "00:11:29" },
      { rank: 3, username: "Wonderlands", solvedAt: "00:15:02" },
    ],
    aiHint:
      "Jika server membaca file key dari path `kid` tanpa sanitasi, arahkan `kid` ke `/dev/null` agar secret key-nya menjadi string kosong `\"\"`.",
  },
  {
    id: "neon-heap",
    title: "Neon Tcache",
    category: "Pwn",
    difficulty: "INSANE",
    points: 500,
    author: "bin_akito",
    tags: ["Heap", "UAF", "glibc 2.35"],
    description:
      "A high-speed audio sampler manages track chunks on the glibc 2.35 heap. Trigger a Use-After-Free in the remix routine, bypass safe-linking, and achieve arbitrary code execution.",
    connection: "nc pwn.miraictf.local 31339",
    attachments: [
      { name: "neon_sampler", size: "24.8 KB" },
      { name: "Dockerfile", size: "1.1 KB" },
    ],
    flag: "mirai{tcache_safe_linking_pwned}",
    solvesCount: 5,
    solvers: [
      { rank: 1, username: "ProjectZeroJP", solvedAt: "02:11:45" },
      { rank: 2, username: "KanonSec", solvedAt: "02:47:19" },
      { rank: 3, username: "N25_Nightcord", solvedAt: "03:05:33" },
    ],
    aiHint:
      "Pada glibc 2.35, pointer `next` tcache di-XOR dengan `(chunk_addr >> 12)`. Kamu perlu heap leak terlebih dahulu dari chunk yang di-free untuk mendekode mangled pointer.",
  },
  {
    id: "curve-duet",
    title: "Elliptic Duet",
    category: "Crypto",
    difficulty: "MEDIUM",
    points: 250,
    author: "kuro_math",
    tags: ["ECC", "Nonce Reuse", "ECDSA"],
    description:
      "Two signed setlist announcements share an identical ephemeral `r` value due to a broken PRNG. Recover the private signing key `d` and decrypt the final bonus track.",
    attachments: [{ name: "ecdsa_duet.py", size: "4.4 KB" }],
    flag: "mirai{ecdsa_repeated_k_fatal_flaw}",
    solvesCount: 39,
    solvers: [
      { rank: 1, username: "N25_Nightcord", solvedAt: "00:21:14" },
      { rank: 2, username: "RazaCTF", solvedAt: "00:28:55" },
      { rank: 3, username: "KanonSec", solvedAt: "00:31:10" },
    ],
    aiHint:
      "Jika dua tanda tangan ECDSA `(r, s1)` dan `(r, s2)` memakai nonce `k` yang sama, maka `k = (z1 - z2) * inv(s1 - s2) mod n`. Dari `k`, private key `d` langsung bisa dihitung.",
  },
  {
    id: "pixel-chorus",
    title: "Pixel Chorus",
    category: "Forensics",
    difficulty: "MEDIUM",
    points: 180,
    author: "net_haruka",
    tags: ["PNG", "LSB", "Chunks"],
    description:
      "This album cover looks crisp, but `pngcheck` complains about trailing bytes and subtle LSB anomalies in the alpha channel.",
    attachments: [{ name: "chorus_cover.png", size: "920 KB" }],
    flag: "mirai{png_alpha_lsb_hidden_track}",
    solvesCount: 51,
    solvers: [
      { rank: 1, username: "Wonderlands", solvedAt: "00:16:08" },
      { rank: 2, username: "LeoNeedShell", solvedAt: "00:20:42" },
      { rank: 3, username: "VividSquad", solvedAt: "00:25:19" },
    ],
    aiHint:
      "Coba periksa bit paling tidak signifikan (LSB) pada channel Alpha atau gunakan `zsteg` / script Python `PIL` untuk mengekstrak bit dari setiap pixel.",
  },
  {
    id: "synth-ssti",
    title: "Synth Template",
    category: "Web",
    difficulty: "HARD",
    points: 350,
    author: "shio_rhythm",
    tags: ["Python", "Jinja2", "SSTI"],
    description:
      "Customize your concert badge with Jinja2 templates! The filter strips underscores and brackets, yet a sandbox escape is still possible.",
    connection: "https://synth-ssti.miraictf.local",
    attachments: [{ name: "app.py", size: "2.9 KB" }],
    flag: "mirai{jinja2_attr_filter_bypass}",
    solvesCount: 22,
    solvers: [
      { rank: 1, username: "KanonSec", solvedAt: "00:33:41" },
      { rank: 2, username: "VividSquad", solvedAt: "00:47:12" },
      { rank: 3, username: "RazaCTF", solvedAt: "00:59:48" },
    ],
    aiHint:
      "Jika `_` dan `[]` diblokir di Jinja2, gunakan filter `|attr(...)` dikombinasikan dengan `request.args` atau hex escape `\\x5f` di dalam string.",
  },
  {
    id: "midi-cipher",
    title: "Midnight MIDI",
    category: "Misc",
    difficulty: "EASY",
    points: 75,
    author: "rev_mizuki",
    tags: ["MIDI", "Encoding", "Audio"],
    description:
      "Listen closely to the note velocities in this short MIDI sequence. Each velocity value maps directly to an ASCII character.",
    attachments: [{ name: "midnight.mid", size: "14 KB" }],
    flag: "mirai{midi_velocity_music_notes}",
    solvesCount: 95,
    solvers: [
      { rank: 1, username: "LeoNeedShell", solvedAt: "00:06:19" },
      { rank: 2, username: "Wonderlands", solvedAt: "00:08:02" },
      { rank: 3, username: "N25_Nightcord", solvedAt: "00:09:44" },
    ],
    aiHint:
      "Gunakan library Python `mido` untuk iterasi semua pesan `note_on` dengan `velocity > 0`, lalu konversi nilai `msg.velocity` ke karakter ASCII dengan `chr()`.",
  },
  {
    id: "wasm-groove",
    title: "WASM Groove",
    category: "Rev",
    difficulty: "INSANE",
    points: 480,
    author: "rev_mizuki",
    tags: ["WebAssembly", "SIMD", "Deobfuscation"],
    description:
      "A WebAssembly rhythm anti-cheat module checks user inputs using SIMD vector shuffling and XOR-rotated lookup tables.",
    attachments: [{ name: "anticheat.wasm", size: "89 KB" }],
    flag: "mirai{wasm_simd_shuffle_cracked}",
    solvesCount: 7,
    solvers: [
      { rank: 1, username: "ProjectZeroJP", solvedAt: "01:48:22" },
      { rank: 2, username: "N25_Nightcord", solvedAt: "02:09:11" },
      { rank: 3, username: "KanonSec", solvedAt: "02:34:05" },
    ],
    aiHint:
      "Gunakan `wasm2wat` atau Ghidra WebAssembly plugin untuk melihat fungsi `check_flag`, lalu fokus pada konstanta di bagian `data` segment.",
  },
];

export type CourseCategory =
  | "All"
  | "Networking"
  | "Web Security"
  | "Cryptography"
  | "Linux & Forensics"
  | "Reverse Eng.";

export interface CourseEpisode {
  id: string;
  number: string;
  title: string;
  duration: string;
  youtubeId: string;
  summary: string;
  completed: boolean;
}

export interface CourseResource {
  title: string;
  type: "PDF" | "Cheatsheet" | "Lab Files";
  size: string;
}

export interface Course {
  id: string;
  moduleNumber: string;
  title: string;
  category: Exclude<CourseCategory, "All">;
  instructor: string;
  difficulty: Difficulty;
  totalDuration: string;
  overview: string;
  tags: string[];
  episodes: CourseEpisode[];
  resources: CourseResource[];
}

export const COURSES: Course[] = [
  {
    id: "sqli-101",
    moduleNumber: "01",
    title: "SQL Injection 101",
    category: "Web Security",
    instructor: "Mirai Academy • LiveOverflow & PortSwigger",
    difficulty: "EASY",
    totalDuration: "46m",
    overview:
      "Master the fundamentals of SQL Injection from authentication bypasses and UNION-based extraction to blind boolean & time-based techniques used in modern CTF web challenges.",
    tags: ["SQLi", "UNION", "Blind SQLi", "OWASP"],
    episodes: [
      {
        id: "sqli-ep1",
        number: "01",
        title: "How SQL Injection Works Under the Hood",
        duration: "12:40",
        youtubeId: "ciNHn38EyRc",
        summary:
          "Understand string concatenation flaws in SQL queries and how single quotes break query structure.",
        completed: true,
      },
      {
        id: "sqli-ep2",
        number: "02",
        title: "UNION-Based Data Extraction",
        duration: "15:18",
        youtubeId: "_jKylhJtPmI",
        summary:
          "Enumerate column counts with ORDER BY and extract database schemas using UNION SELECT.",
        completed: true,
      },
      {
        id: "sqli-ep3",
        number: "03",
        title: "Blind & Time-Based SQLi Automation",
        duration: "18:05",
        youtubeId: "2OPVViV-GQk",
        summary:
          "Write a clean Python binary-search script to exfiltrate flags character by character.",
        completed: false,
      },
    ],
    resources: [
      { title: "SQLi Payload & Bypass Cheatsheet", type: "Cheatsheet", size: "420 KB" },
      { title: "Local Docker Vulnerable Lab", type: "Lab Files", size: "2.8 MB" },
      { title: "Prepared Statements Defense Guide", type: "PDF", size: "1.1 MB" },
    ],
  },
  {
    id: "http-networking",
    moduleNumber: "02",
    title: "Packet Analysis & TCP/IP Essentials",
    category: "Networking",
    instructor: "NetNinja Sec • Wireshark Lab",
    difficulty: "EASY",
    totalDuration: "38m",
    overview:
      "Learn how packets travel across layers, how to inspect TCP handshakes, HTTP/2 streams, and spot covert DNS or ICMP data exfiltration in PCAP files.",
    tags: ["Wireshark", "TCP/IP", "PCAP", "DNS"],
    episodes: [
      {
        id: "net-ep1",
        number: "01",
        title: "TCP 3-Way Handshake & Stream Reassembly",
        duration: "11:22",
        youtubeId: "TkCSr30UojM",
        summary:
          "Follow TCP streams in Wireshark and identify anomalies in SYN/ACK flags.",
        completed: true,
      },
      {
        id: "net-ep2",
        number: "02",
        title: "Hunting DNS Tunneling in CTF Captures",
        duration: "14:50",
        youtubeId: "OU-A2EmVrTY",
        summary:
          "Use tshark filters to extract hex-encoded subdomains and rebuild hidden archives.",
        completed: true,
      },
      {
        id: "net-ep3",
        number: "03",
        title: "HTTP Request Smuggling Concepts",
        duration: "12:15",
        youtubeId: "312RhVWUEZo",
        summary:
          "Explore Content-Length vs Transfer-Encoding desync between reverse proxies and backends.",
        completed: true,
      },
    ],
    resources: [
      { title: "Wireshark Display Filter Reference", type: "Cheatsheet", size: "310 KB" },
      { title: "Sample Rehearsal PCAP Pack", type: "Lab Files", size: "4.5 MB" },
    ],
  },
  {
    id: "modern-crypto-rsa",
    moduleNumber: "03",
    title: "RSA & Modular Arithmetic for CTFs",
    category: "Cryptography",
    instructor: "CryptoPals Dojo",
    difficulty: "MEDIUM",
    totalDuration: "52m",
    overview:
      "Demystify modular inverses, Euler's totient, Fermat factorization, Wiener's attack, and Hastad's broadcast attack with hands-on Python scripts.",
    tags: ["RSA", "Number Theory", "CRT", "Python"],
    episodes: [
      {
        id: "cry-ep1",
        number: "01",
        title: "RSA Keygen & Small Public Exponent Pitfalls",
        duration: "16:30",
        youtubeId: "wXB-V_Keiu8",
        summary:
          "Why e=3 without padding fails and how cube roots break small-message RSA.",
        completed: true,
      },
      {
        id: "cry-ep2",
        number: "02",
        title: "Chinese Remainder Theorem in Action",
        duration: "19:10",
        youtubeId: "ru7mWZJlRQg",
        summary:
          "Implement CRT in Python to combine multiple ciphertexts into one recoverable integer.",
        completed: false,
      },
      {
        id: "cry-ep3",
        number: "03",
        title: "Common Modulus & Wiener's Attack",
        duration: "16:20",
        youtubeId: "4zahvcJ9glg",
        summary:
          "Use continued fractions to recover small private exponents d.",
        completed: false,
      },
    ],
    resources: [
      { title: "RSA Attack Decision Tree", type: "PDF", size: "780 KB" },
      { title: "PyCryptodome Starter Scripts", type: "Lab Files", size: "150 KB" },
    ],
  },
  {
    id: "linux-forensics-cli",
    moduleNumber: "04",
    title: "Linux Forensics & Disk Triage",
    category: "Linux & Forensics",
    instructor: "DFIR Sekai Lab",
    difficulty: "EASY",
    totalDuration: "41m",
    overview:
      "Investigate compromised Linux images, extract deleted files, inspect bash history, cron persistence, and analyze memory dumps with Volatility.",
    tags: ["Linux", "Forensics", "Volatility", "Binwalk"],
    episodes: [
      {
        id: "lin-ep1",
        number: "01",
        title: "File Carving with Binwalk & Foremost",
        duration: "13:15",
        youtubeId: "qi9e3pA4wYc",
        summary:
          "Detect embedded ZIPs and ELF binaries inside PNGs and firmware blobs.",
        completed: true,
      },
      {
        id: "lin-ep2",
        number: "02",
        title: "Hunting Persistence in /etc & Cron",
        duration: "14:40",
        youtubeId: "W5V_eX7Q0dI",
        summary:
          "Audit systemd services, SSH authorized_keys, and suspicious timestamps.",
        completed: true,
      },
      {
        id: "lin-ep3",
        number: "03",
        title: "Memory Dump Analysis Basics",
        duration: "13:10",
        youtubeId: "1v9X7y5Q9tU",
        summary:
          "Extract process lists and environment variables from raw RAM captures.",
        completed: true,
      },
    ],
    resources: [
      { title: "Linux Triage One-Liners", type: "Cheatsheet", size: "290 KB" },
      { title: "PNG & Magic Bytes Reference", type: "PDF", size: "640 KB" },
    ],
  },
  {
    id: "ghidra-rev-101",
    moduleNumber: "05",
    title: "Reverse Engineering with Ghidra",
    category: "Reverse Eng.",
    instructor: "Mizuki Binary Studio",
    difficulty: "HARD",
    totalDuration: "58m",
    overview:
      "Navigate x86_64 disassembly, rename structs in Ghidra, patch anti-debug checks, and write Z3 constraint solvers for crackme binaries.",
    tags: ["Ghidra", "x86_64", "Z3", "Crackme"],
    episodes: [
      {
        id: "rev-ep1",
        number: "01",
        title: "Ghidra Decompiler Workflow & Symbols",
        duration: "18:45",
        youtubeId: "fTGTnrgRgWQ",
        summary:
          "Locate main(), trace cross-references, and clean up pointer types.",
        completed: false,
      },
      {
        id: "rev-ep2",
        number: "02",
        title: "Solving Crackmes with Z3 Solver",
        duration: "21:10",
        youtubeId: "9fJ8W8X7Y6Z",
        summary:
          "Translate decompiled bit-operations directly into symbolic equations.",
        completed: false,
      },
      {
        id: "rev-ep3",
        number: "03",
        title: "Dynamic Analysis with GDB + pwndbg",
        duration: "18:05",
        youtubeId: "V7T1wJ3x9kI",
        summary:
          "Set hardware breakpoints and inspect register states during flag checks.",
        completed: false,
      },
    ],
    resources: [
      { title: "x86_64 Calling Convention Sheet", type: "Cheatsheet", size: "510 KB" },
      { title: "Practice Crackme Pack (3 Binaries)", type: "Lab Files", size: "1.9 MB" },
    ],
  },
  {
    id: "ssrf-jwt-web",
    moduleNumber: "06",
    title: "Modern Web Exploitation: SSRF & JWT",
    category: "Web Security",
    instructor: "Shio WebSec",
    difficulty: "MEDIUM",
    totalDuration: "44m",
    overview:
      "Deep dive into Server-Side Request Forgery bypasses, URL parser differentials, and JSON Web Token signature attacks.",
    tags: ["SSRF", "JWT", "Node.js", "Parser"],
    episodes: [
      {
        id: "web2-ep1",
        number: "01",
        title: "URL Parser Differentials & Loopback Bypasses",
        duration: "15:20",
        youtubeId: "ih2025SSRF1",
        summary:
          "Bypass naive host allowlists using IPv6, decimal IPs, and DNS rebinding.",
        completed: false,
      },
      {
        id: "web2-ep2",
        number: "02",
        title: "JWT Header Injection (alg=none, kid, jwk)",
        duration: "14:35",
        youtubeId: "P001JWTAuth",
        summary:
          "Forge admin tokens when signature verification trusts user-supplied headers.",
        completed: false,
      },
      {
        id: "web2-ep3",
        number: "03",
        title: "SSTI in Jinja2 & Sandbox Escapes",
        duration: "14:05",
        youtubeId: "SSTI_Jinja2",
        summary:
          "Chain Python MRO subclasses to achieve RCE through template filters.",
        completed: false,
      },
    ],
    resources: [
      { title: "SSRF Bypass Wordlist", type: "Cheatsheet", size: "190 KB" },
      { title: "JWT Attack Matrix", type: "PDF", size: "870 KB" },
    ],
  },
  {
    id: "ecc-signatures",
    moduleNumber: "07",
    title: "Elliptic Curve & ECDSA Pitfalls",
    category: "Cryptography",
    instructor: "CryptoPals Dojo",
    difficulty: "HARD",
    totalDuration: "49m",
    overview:
      "Learn elliptic curve point addition, nonce reuse in ECDSA, and invalid curve attacks used in advanced CTF crypto problems.",
    tags: ["ECC", "ECDSA", "SageMath"],
    episodes: [
      {
        id: "ecc-ep1",
        number: "01",
        title: "Elliptic Curve Geometry & Group Law",
        duration: "16:15",
        youtubeId: "NF1pwjL9-DE",
        summary:
          "Visualize point addition and scalar multiplication over finite fields.",
        completed: false,
      },
      {
        id: "ecc-ep2",
        number: "02",
        title: "Breaking ECDSA with Repeated Nonces",
        duration: "17:30",
        youtubeId: "S9JGmA5_unY",
        summary:
          "Recover private keys algebraically when two signatures share the same k.",
        completed: false,
      },
    ],
    resources: [
      { title: "SageMath ECC Snippet Book", type: "Cheatsheet", size: "340 KB" },
    ],
  },
  {
    id: "tls-traffic-audit",
    moduleNumber: "08",
    title: "TLS Decryption & Malware Traffic",
    category: "Networking",
    instructor: "NetNinja Sec",
    difficulty: "MEDIUM",
    totalDuration: "35m",
    overview:
      "Use SSLKEYLOGFILE to decrypt TLS 1.3 sessions in Wireshark and extract C2 beacons from realistic incident response captures.",
    tags: ["TLS 1.3", "Wireshark", "IR"],
    episodes: [
      {
        id: "tls-ep1",
        number: "01",
        title: "Decrypting TLS with SSLKEYLOGFILE",
        duration: "16:50",
        youtubeId: "86cGZMAST2A",
        summary:
          "Configure Wireshark pre-master secret logs to inspect encrypted HTTP traffic.",
        completed: false,
      },
      {
        id: "tls-ep2",
        number: "02",
        title: "Spotting C2 Beacons & JA3 Fingerprints",
        duration: "18:10",
        youtubeId: "5oJ0x9A1b2C",
        summary:
          "Identify periodic callbacks and anomalous TLS client hello fingerprints.",
        completed: false,
      },
    ],
    resources: [
      { title: "TLS Inspection Lab Guide", type: "PDF", size: "1.0 MB" },
    ],
  },
];

export const SCOREBOARD_TIMESTAMPS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
];

export interface MatrixChallenge {
  id: string;
  shortName: string;
  category: "Web" | "Crypto" | "Pwn" | "Rev" | "Misc";
  points: number;
}

export const MATRIX_CATEGORY_COLORS: Record<MatrixChallenge["category"], string> = {
  Web: "#47C4EE",
  Crypto: "#A855F7",
  Pwn: "#F25F8B",
  Rev: "#F59E0B",
  Misc: "#34D399",
};

export const MATRIX_CHALLENGES: MatrixChallenge[] = [
  { id: "m1", shortName: "Migurimental", category: "Web", points: 200 },
  { id: "m2", shortName: "Harmonic JWT", category: "Web", points: 120 },
  { id: "m3", shortName: "Synth SSTI", category: "Web", points: 350 },
  { id: "m4", shortName: "Pastel RSA", category: "Crypto", points: 50 },
  { id: "m5", shortName: "Elliptic Duet", category: "Crypto", points: 250 },
  { id: "m6", shortName: "Lattice Beat", category: "Crypto", points: 420 },
  { id: "m7", shortName: "Encore Stack", category: "Pwn", points: 396 },
  { id: "m8", shortName: "Neon Tcache", category: "Pwn", points: 500 },
  { id: "m9", shortName: "Format Solo", category: "Pwn", points: 220 },
  { id: "m10", shortName: "Beatmap VM", category: "Rev", points: 420 },
  { id: "m11", shortName: "WASM Groove", category: "Rev", points: 480 },
  { id: "m12", shortName: "Crackme 01", category: "Rev", points: 150 },
  { id: "m13", shortName: "Midnight MIDI", category: "Misc", points: 75 },
  { id: "m14", shortName: "Echoes Wire", category: "Misc", points: 100 },
  { id: "m15", shortName: "Pixel Chorus", category: "Misc", points: 180 },
];

export type SolveStatus = "first_blood" | "solved" | "unsolved";

export interface MatrixSolveCell {
  status: SolveStatus;
  solvedAt?: string;
}

export interface ScoreboardPlayer {
  rank: number;
  username: string;
  teamTag: string;
  avatarInitials: string;
  avatarBg: string;
  totalScore: number;
  solvesCount: number;
  sparkline: number[];
  scoreHistory: number[];
  lineColor: string;
  challengeSolves: Record<string, MatrixSolveCell>;
}

const buildSolves = (
  solvedMap: Record<string, [SolveStatus, string?]>
): Record<string, MatrixSolveCell> => {
  const result: Record<string, MatrixSolveCell> = {};
  for (const ch of MATRIX_CHALLENGES) {
    const entry = solvedMap[ch.id];
    if (entry) {
      result[ch.id] = { status: entry[0], solvedAt: entry[1] };
    } else {
      result[ch.id] = { status: "unsolved" };
    }
  }
  return result;
};

export const SCOREBOARD_PLAYERS: ScoreboardPlayer[] = [
  {
    rank: 1,
    username: "ProjectZeroJP",
    teamTag: "PZJ",
    avatarInitials: "PZ",
    avatarBg: "#F25F8B",
    totalScore: 3911,
    solvesCount: 14,
    sparkline: [12, 24, 38, 55, 70, 86, 94, 100],
    scoreHistory: [320, 890, 1450, 2120, 2680, 3190, 3580, 3911],
    lineColor: "#F25F8B",
    challengeSolves: buildSolves({
      m1: ["solved", "09:26"],
      m2: ["solved", "09:34"],
      m3: ["solved", "10:12"],
      m4: ["solved", "09:11"],
      m5: ["solved", "10:45"],
      m6: ["solved", "13:20"],
      m7: ["first_blood", "09:38"],
      m8: ["first_blood", "11:11"],
      m9: ["solved", "12:04"],
      m10: ["solved", "10:58"],
      m11: ["first_blood", "14:48"],
      m12: ["solved", "09:50"],
      m13: ["solved", "09:15"],
      m14: ["solved", "09:42"],
    }),
  },
  {
    rank: 2,
    username: "KanonSec",
    teamTag: "KNS",
    avatarInitials: "KS",
    avatarBg: "#47C4EE",
    totalScore: 3691,
    solvesCount: 13,
    sparkline: [15, 30, 42, 60, 74, 82, 90, 96],
    scoreHistory: [410, 980, 1420, 1980, 2490, 2940, 3360, 3691],
    lineColor: "#47C4EE",
    challengeSolves: buildSolves({
      m1: ["first_blood", "09:14"],
      m2: ["solved", "09:21"],
      m3: ["first_blood", "09:33"],
      m4: ["solved", "09:05"],
      m5: ["solved", "10:31"],
      m7: ["solved", "09:49"],
      m8: ["solved", "11:47"],
      m9: ["solved", "12:38"],
      m10: ["solved", "11:15"],
      m11: ["solved", "15:34"],
      m12: ["solved", "10:02"],
      m13: ["solved", "09:20"],
      m14: ["solved", "09:12"],
    }),
  },
  {
    rank: 3,
    username: "N25_Nightcord",
    teamTag: "N25",
    avatarInitials: "N2",
    avatarBg: "#8B5CF6",
    totalScore: 3441,
    solvesCount: 12,
    sparkline: [10, 28, 45, 58, 69, 78, 88, 92],
    scoreHistory: [290, 820, 1380, 1890, 2340, 2760, 3110, 3441],
    lineColor: "#8B5CF6",
    challengeSolves: buildSolves({
      m1: ["solved", "09:19"],
      m2: ["solved", "09:45"],
      m4: ["first_blood", "09:04"],
      m5: ["first_blood", "09:21"],
      m6: ["first_blood", "12:18"],
      m8: ["solved", "12:05"],
      m9: ["solved", "13:14"],
      m10: ["first_blood", "09:44"],
      m11: ["solved", "15:09"],
      m12: ["solved", "10:20"],
      m13: ["solved", "09:09"],
      m15: ["solved", "11:30"],
    }),
  },
  {
    rank: 4,
    username: "RazaCTF",
    teamTag: "RZA",
    avatarInitials: "RZ",
    avatarBg: "#34D399",
    totalScore: 2891,
    solvesCount: 11,
    sparkline: [8, 22, 34, 48, 62, 70, 80, 85],
    scoreHistory: [210, 640, 1080, 1520, 1940, 2290, 2610, 2891],
    lineColor: "#34D399",
    challengeSolves: buildSolves({
      m1: ["solved", "09:41"],
      m2: ["solved", "10:15"],
      m3: ["solved", "09:59"],
      m4: ["solved", "09:18"],
      m5: ["solved", "09:28"],
      m7: ["solved", "10:12"],
      m9: ["first_blood", "11:02"],
      m12: ["solved", "10:40"],
      m13: ["solved", "09:30"],
      m14: ["solved", "09:10"],
      m15: ["solved", "12:22"],
    }),
  },
  {
    rank: 5,
    username: "VividSquad",
    teamTag: "VBS",
    avatarInitials: "VS",
    avatarBg: "#F59E0B",
    totalScore: 2545,
    solvesCount: 10,
    sparkline: [12, 20, 35, 44, 56, 65, 74, 80],
    scoreHistory: [250, 590, 990, 1380, 1750, 2040, 2320, 2545],
    lineColor: "#F59E0B",
    challengeSolves: buildSolves({
      m1: ["solved", "09:53"],
      m2: ["first_blood", "09:09"],
      m3: ["solved", "09:47"],
      m4: ["solved", "09:22"],
      m5: ["solved", "11:10"],
      m10: ["solved", "10:24"],
      m12: ["solved", "11:05"],
      m13: ["solved", "09:36"],
      m14: ["solved", "10:18"],
      m15: ["solved", "09:25"],
    }),
  },
  {
    rank: 6,
    username: "LeoNeedShell",
    teamTag: "LNS",
    avatarInitials: "LN",
    avatarBg: "#38BDF8",
    totalScore: 2210,
    solvesCount: 9,
    sparkline: [10, 19, 28, 39, 50, 61, 68, 74],
    scoreHistory: [180, 480, 820, 1180, 1510, 1820, 2050, 2210],
    lineColor: "#38BDF8",
    challengeSolves: buildSolves({
      m1: ["solved", "10:20"],
      m2: ["solved", "10:42"],
      m4: ["solved", "09:07"],
      m6: ["solved", "14:05"],
      m7: ["solved", "13:20"],
      m12: ["first_blood", "09:45"],
      m13: ["first_blood", "09:06"],
      m14: ["first_blood", "09:08"],
      m15: ["solved", "09:20"],
    }),
  },
  {
    rank: 7,
    username: "Wonderlands",
    teamTag: "WxS",
    avatarInitials: "WL",
    avatarBg: "#FB7185",
    totalScore: 1965,
    solvesCount: 8,
    sparkline: [9, 18, 26, 36, 48, 56, 62, 68],
    scoreHistory: [160, 430, 740, 1060, 1340, 1610, 1810, 1965],
    lineColor: "#FB7185",
    challengeSolves: buildSolves({
      m1: ["solved", "11:08"],
      m2: ["solved", "09:15"],
      m3: ["solved", "12:40"],
      m4: ["solved", "09:11"],
      m5: ["solved", "12:55"],
      m12: ["solved", "11:32"],
      m13: ["solved", "09:08"],
      m15: ["first_blood", "09:16"],
    }),
  },
  {
    rank: 8,
    username: "MoreMorePwn",
    teamTag: "MMJ",
    avatarInitials: "MM",
    avatarBg: "#2ECC71",
    totalScore: 1740,
    solvesCount: 7,
    sparkline: [5, 14, 24, 33, 41, 49, 55, 61],
    scoreHistory: [120, 360, 660, 950, 1210, 1430, 1610, 1740],
    lineColor: "#2ECC71",
    challengeSolves: buildSolves({
      m1: ["solved", "11:44"],
      m4: ["solved", "09:25"],
      m7: ["solved", "12:10"],
      m9: ["solved", "13:05"],
      m12: ["solved", "12:18"],
      m13: ["solved", "09:42"],
      m14: ["solved", "10:50"],
    }),
  },
  {
    rank: 9,
    username: "MiraiSpark",
    teamTag: "MRS",
    avatarInitials: "MS",
    avatarBg: "#6366F1",
    totalScore: 1515,
    solvesCount: 7,
    sparkline: [6, 12, 21, 30, 38, 44, 51, 56],
    scoreHistory: [110, 310, 560, 810, 1040, 1250, 1410, 1515],
    lineColor: "#6366F1",
    challengeSolves: buildSolves({
      m1: ["solved", "12:15"],
      m2: ["solved", "10:50"],
      m4: ["solved", "09:33"],
      m5: ["solved", "13:45"],
      m13: ["solved", "09:55"],
      m14: ["solved", "11:20"],
      m15: ["solved", "13:10"],
    }),
  },
  {
    rank: 10,
    username: "CipherBento",
    teamTag: "CBT",
    avatarInitials: "CB",
    avatarBg: "#EC4899",
    totalScore: 1320,
    solvesCount: 6,
    sparkline: [4, 10, 19, 27, 34, 41, 47, 52],
    scoreHistory: [90, 260, 490, 720, 910, 1090, 1220, 1320],
    lineColor: "#EC4899",
    challengeSolves: buildSolves({
      m2: ["solved", "11:12"],
      m4: ["solved", "09:40"],
      m5: ["solved", "14:02"],
      m12: ["solved", "13:15"],
      m13: ["solved", "10:12"],
      m14: ["solved", "11:48"],
    }),
  },
  {
    rank: 11,
    username: "CyberOnigiri",
    teamTag: "ONG",
    avatarInitials: "CO",
    avatarBg: "#14B8A6",
    totalScore: 1145,
    solvesCount: 5,
    sparkline: [4, 9, 16, 22, 29, 36, 41, 46],
    scoreHistory: [75, 220, 410, 620, 790, 950, 1060, 1145],
    lineColor: "#14B8A6",
    challengeSolves: buildSolves({
      m1: ["solved", "13:22"],
      m4: ["solved", "10:05"],
      m12: ["solved", "14:10"],
      m13: ["solved", "10:33"],
      m15: ["solved", "14:40"],
    }),
  },
  {
    rank: 12,
    username: "KitsuneShell",
    teamTag: "KTN",
    avatarInitials: "KT",
    avatarBg: "#F97316",
    totalScore: 970,
    solvesCount: 5,
    sparkline: [3, 8, 14, 20, 25, 31, 37, 42],
    scoreHistory: [50, 190, 350, 520, 680, 810, 900, 970],
    lineColor: "#F97316",
    challengeSolves: buildSolves({
      m2: ["solved", "12:04"],
      m4: ["solved", "10:19"],
      m12: ["solved", "14:55"],
      m13: ["solved", "11:02"],
      m14: ["solved", "12:41"],
    }),
  },
  {
    rank: 13,
    username: "ByteMochi",
    teamTag: "BMC",
    avatarInitials: "BM",
    avatarBg: "#A855F7",
    totalScore: 770,
    solvesCount: 4,
    sparkline: [2, 6, 11, 16, 21, 26, 30, 35],
    scoreHistory: [50, 150, 270, 410, 530, 640, 710, 770],
    lineColor: "#A855F7",
    challengeSolves: buildSolves({
      m1: ["solved", "14:10"],
      m4: ["solved", "10:40"],
      m13: ["solved", "11:28"],
      m14: ["solved", "13:15"],
    }),
  },
  {
    rank: 14,
    username: "AoiPacket",
    teamTag: "AOI",
    avatarInitials: "AP",
    avatarBg: "#0EA5E9",
    totalScore: 525,
    solvesCount: 4,
    sparkline: [2, 5, 9, 13, 17, 21, 25, 29],
    scoreHistory: [50, 120, 210, 300, 380, 440, 490, 525],
    lineColor: "#0EA5E9",
    challengeSolves: buildSolves({
      m2: ["solved", "13:50"],
      m4: ["solved", "11:05"],
      m13: ["solved", "12:11"],
      m15: ["solved", "15:18"],
    }),
  },
  {
    rank: 15,
    username: "SakuraRoot",
    teamTag: "SKR",
    avatarInitials: "SR",
    avatarBg: "#E11D48",
    totalScore: 345,
    solvesCount: 3,
    sparkline: [1, 4, 7, 10, 13, 16, 19, 22],
    scoreHistory: [50, 90, 140, 190, 240, 280, 315, 345],
    lineColor: "#E11D48",
    challengeSolves: buildSolves({
      m4: ["solved", "11:45"],
      m13: ["solved", "12:30"],
      m14: ["solved", "14:22"],
    }),
  },
];

const CYBER_KEYWORDS = [
  "ctf",
  "sql",
  "sqli",
  "xss",
  "ssrf",
  "csrf",
  "jwt",
  "ssti",
  "rce",
  "pwn",
  "rop",
  "heap",
  "tcache",
  "libc",
  "buffer",
  "overflow",
  "rsa",
  "ecc",
  "ecdsa",
  "aes",
  "crypto",
  "cipher",
  "hash",
  "forensic",
  "pcap",
  "wireshark",
  "tshark",
  "lsb",
  "png",
  "stego",
  "rev",
  "reverse",
  "ghidra",
  "ida",
  "wasm",
  "gdb",
  "z3",
  "binary",
  "vm",
  "linux",
  "network",
  "tcp",
  "dns",
  "http",
  "tls",
  "port",
  "payload",
  "exploit",
  "hint",
  "analisis",
  "analyze",
  "konsep",
  "concept",
  "flag",
  "mirai",
  "challenge",
  "course",
  "lesson",
  "security",
  "cyber",
  "web",
  "misc",
  "script",
  "python",
  "bash",
  "shell",
  "bypass",
  "decode",
  "encode",
  "cara mulai",
  "jelaskan",
  "beri hint",
];

export function getMockAIResponse(
  input: string,
  context?: { title?: string; category?: string; hint?: string }
): { isBlocked: boolean; text: string } {
  const normalized = input.toLowerCase().trim();

  const hasCyberSignal = CYBER_KEYWORDS.some((kw) => normalized.includes(kw));

  if (!hasCyberSignal) {
    return {
      isBlocked: true,
      text: "Topik di luar cakupan (Off-Topic): Mirai AI hanya dapat membantu topik pembelajaran keamanan siber, analisis CTF, dan materi kursus di MiraiCTF. Silakan ajukan pertanyaan seputar konsep keamanan, metodologi analisis, atau hint challenge aktif.",
    };
  }

  const subject = context?.title ? `**${context.title}**` : "materi keamanan siber ini";
  const category = context?.category ? ` (${context.category})` : "";

  if (normalized.includes("hint")) {
    return {
      isBlocked: false,
      text: context?.hint
        ? `Hint ringan untuk ${subject}${category}:\n\n${context.hint}\n\nCoba uji hipotesis tersebut langkah demi langkah dan perhatikan respons sistemnya.`
        : `Hint ringan untuk ${subject}: Mulai dengan memetakan input yang dikontrol pengguna dan periksa bagaimana aplikasi memvalidasi atau mem-parsing data tersebut.`,
    };
  }

  if (normalized.includes("mulai") || normalized.includes("analisis") || normalized.includes("analyze")) {
    return {
      isBlocked: false,
      text: `Checklist awal menganalisis ${subject}${category}:\n1. Baca deskripsi & identifikasi attack surface (endpoint, binary, atau file capture).\n2. Inspeksi attachment / source code terlebih dahulu sebelum brute-force.\n3. Catat asumsi validasi yang terlihat rapuh lalu buat PoC minimal di terminal atau Python.`,
    };
  }

  if (normalized.includes("jelaskan") || normalized.includes("konsep")) {
    return {
      isBlocked: false,
      text: `Penjelasan konsep untuk ${subject}${category}:\n\nPada kategori ${context?.category || "keamanan siber"}, kerentanan umumnya muncul saat batas kepercayaan (trust boundary) antara input pengguna dan parser/eksekutor tidak divalidasi secara konsisten. Fokus pada bagaimana data mengalir dari sumber input hingga ke sink sensitif.`,
    };
  }

  return {
    isBlocked: false,
    text: `Untuk ${subject}${category}, pastikan kamu memeriksa perilaku parser, header/metadata, serta logika validasi di sisi server atau binary. Jika ingin arahan lebih spesifik, coba klik chip "Beri hint ringan" atau tanyakan bagian teknis tertentu yang sedang kamu uji.`,
  };
}
