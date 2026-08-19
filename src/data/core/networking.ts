import type { CoreTopic } from './types';

export const NETWORKING: CoreTopic = {
  id: 'networking',
  name: 'Networking',
  glyph: '🌐',
  oneLiner: 'OSI, TCP vs UDP, and what happens when you type a URL.',
  estMinutes: 30,
  priority: 6,
  why: "You're already strong here — treat this as a 15-minute sanity check, not a study block. The URL walkthrough is the one worth rehearsing aloud.",
  sections: [
    {
      id: 'osi',
      title: 'OSI & TCP/IP models',
      body: `### OSI, seven layers

Top to bottom:

| # | Layer | Job | Examples |
| --- | --- | --- | --- |
| 7 | Application | What the user's software speaks | HTTP, FTP, SMTP, DNS |
| 6 | Presentation | Encoding, encryption, compression | TLS, JPEG, ASCII |
| 5 | Session | Establish/manage/close sessions | NetBIOS, RPC |
| 4 | Transport | End-to-end delivery, ports | **TCP, UDP** |
| 3 | Network | Routing between networks, logical addressing | **IP**, ICMP, routers |
| 2 | Data Link | Node-to-node on the same link, MAC | Ethernet, ARP, switches |
| 1 | Physical | Bits on the wire | Cables, radio, hubs |

Mnemonic, top-down: **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.

### TCP/IP, four layers

What's actually implemented. Know the mapping — it's a standard follow-up.

| TCP/IP | Absorbs OSI layers |
| --- | --- |
| Application | 7, 6, 5 |
| Transport | 4 |
| Internet | 3 |
| Network Access / Link | 2, 1 |

### Which device at which layer

Genuinely asked, and easy marks:

- **Hub** — Layer 1. Repeats to every port, no intelligence.
- **Switch** — Layer 2. Forwards by MAC address.
- **Router** — Layer 3. Forwards by IP, between networks.
- **Firewall** — Layer 3/4 traditionally; Layer 7 for application firewalls.`,
    },
    {
      id: 'tcp-udp',
      title: 'TCP vs UDP',
      body: `| | TCP | UDP |
| --- | --- | --- |
| Connection | Connection-oriented (handshake first) | Connectionless — just send |
| Reliability | Guaranteed delivery, acks, retransmits | None; packets may be lost |
| Ordering | Preserved | Not guaranteed |
| Speed | Slower — more overhead | Faster |
| Header | 20 bytes | 8 bytes |
| Flow/congestion control | Yes | No |
| Uses | HTTP, email, file transfer, SSH | DNS, video streaming, gaming, VoIP |

**The one-line answer:** TCP trades speed for reliability; UDP trades reliability for speed.

**Pick the right example.** Video calls use UDP because a re-sent frame from two seconds ago is worthless — better to drop it and keep going. That reasoning is what they're testing, not the table.

### The three-way handshake

\`\`\`mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: SYN (seq = x)
    S->>C: SYN-ACK (seq = y, ack = x+1)
    C->>S: ACK (ack = y+1)
    Note over C,S: Connection established
\`\`\`

Both sides exchange initial sequence numbers and confirm the other can both send and receive.

**Why three and not two?** Both directions must be confirmed. Two messages only prove the client can reach the server, not the reverse.

**Teardown is four-way** (FIN, ACK, FIN, ACK) because the connection closes independently in each direction — one side can finish sending while still receiving.

### HTTP/3 and QUIC

If you want a modern note: HTTP/3 runs over **QUIC**, which is built on **UDP**, re-implementing reliability in userspace to avoid TCP's head-of-line blocking. It's a good "and what's changed recently" answer.`,
    },
    {
      id: 'url-walkthrough',
      title: 'What happens when you type a URL',
      body: `The classic open-ended question. They're testing breadth and whether you can structure an answer under pressure.

**Rehearse this out loud.** Aim for 60–90 seconds, and offer to go deeper on any step rather than dumping everything.

### 1. URL parsing
The browser splits scheme, host, port, path, query. Checks HSTS — if the domain is on the preload list, \`http://\` is upgraded to \`https://\` before anything leaves the machine.

### 2. DNS resolution
Domain name → IP address. Checked in order:

\`\`\`
browser cache → OS cache → hosts file → recursive resolver (ISP)
    → root nameserver → TLD nameserver (.com) → authoritative nameserver
\`\`\`

DNS runs over **UDP** port 53 (small, fast, retry if lost), falling back to TCP for large responses.

### 3. TCP connection
Three-way handshake — SYN, SYN-ACK, ACK — to the server's IP on port 443.

### 4. TLS handshake
For HTTPS. Certificate exchanged and validated against a trusted CA, cipher suite negotiated, and a **symmetric** session key agreed via asymmetric crypto.

The detail worth knowing: **asymmetric crypto is used only to establish the symmetric key**, because symmetric encryption is far faster for bulk data.

### 5. HTTP request
\`\`\`http
GET /path HTTP/1.1
Host: example.com
User-Agent: ...
\`\`\`

### 6. Server processing
Load balancer → application server → cache or database → response. This is your natural bridge into system design if they want to go there.

### 7. Response and render
Browser receives HTML, then:
- Parses HTML → **DOM**
- Parses CSS → **CSSOM**
- Combines into the **render tree**
- **Layout** (positions) → **Paint** (pixels) → **Composite**

Scripts block parsing unless \`async\` or \`defer\`. Sub-resources trigger their own requests, often reusing the connection via keep-alive.

### Extras that earn credit if you name them
ARP resolving the gateway's MAC address; the OS routing table choosing an interface; connection reuse and HTTP/2 multiplexing.`,
    },
    {
      id: 'http',
      title: 'HTTP, status codes & HTTPS',
      body: `### Methods

| Method | Purpose | Safe | Idempotent |
| --- | --- | --- | --- |
| GET | Retrieve | ✅ | ✅ |
| POST | Create | ❌ | ❌ |
| PUT | Replace entirely | ❌ | ✅ |
| PATCH | Partial update | ❌ | ❌ |
| DELETE | Remove | ❌ | ✅ |

**Idempotent** — running it N times has the same effect as running it once. \`DELETE\` is idempotent (deleting twice leaves it deleted); \`POST\` is not (two calls create two records).

**Safe** — no server state changes at all.

**PUT vs POST** is the classic: PUT replaces at a known URI and is idempotent; POST creates a new subordinate resource and is not.

### Status codes

- **1xx** informational
- **2xx** success — 200 OK, 201 Created, 204 No Content
- **3xx** redirection — 301 permanent, 302 temporary, 304 Not Modified (cached)
- **4xx** client error — 400 Bad Request, **401 Unauthorized**, **403 Forbidden**, 404 Not Found, 429 Too Many Requests
- **5xx** server error — 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout

**401 vs 403** is asked constantly: **401 means "I don't know who you are"** (not authenticated — send credentials). **403 means "I know who you are and you still can't"** (authenticated but not authorised).

### HTTPS

HTTP over TLS. Provides:
- **Confidentiality** — encrypted in transit
- **Integrity** — tampering is detectable
- **Authentication** — the certificate proves the server is who it claims

**Symmetric vs asymmetric:** asymmetric (public/private key pair) is slow but solves key distribution; symmetric is fast but both sides need the same key. TLS uses asymmetric to *agree* a symmetric key, then symmetric for everything after.

### Authentication vs authorisation

**Authentication** — who are you? (login, credentials, tokens)
**Authorisation** — what are you allowed to do? (roles, permissions, policies)

Worth having a real example ready if you've worked with auth libraries or a policy engine — that's a much stronger answer than the textbook definition.`,
    },
  ],
  rapidFire: [
    { q: 'Name the OSI layers, top to bottom.', a: 'Application, Presentation, Session, Transport, Network, Data Link, Physical. "All People Seem To Need Data Processing."' },
    { q: 'Which OSI layer is TCP? Which is IP?', a: 'TCP is Layer 4 (Transport). IP is Layer 3 (Network).' },
    { q: 'How does TCP/IP map to OSI?', a: 'Application (OSI 7,6,5), Transport (4), Internet (3), Network Access (2,1).' },
    { q: 'Switch vs router — which layer?', a: 'Switch is Layer 2, forwarding by MAC. Router is Layer 3, forwarding by IP between networks.' },
    { q: 'TCP vs UDP in one line?', a: 'TCP trades speed for reliability — connection-oriented, ordered, acknowledged. UDP trades reliability for speed.' },
    { q: 'Why does video streaming use UDP?', a: 'A retransmitted frame from two seconds ago is useless — better to drop it and keep playing.' },
    { q: 'Describe the three-way handshake.', a: 'SYN from client, SYN-ACK from server, ACK from client. Exchanges initial sequence numbers and confirms both directions work.' },
    { q: 'Why three messages, not two?', a: 'Two only prove the client can reach the server. The third confirms the reverse direction too.' },
    { q: 'Why is connection teardown four-way?', a: 'Each direction closes independently — one side can finish sending while still receiving.' },
    { q: 'What port and protocol does DNS use?', a: 'Port 53, normally UDP; falls back to TCP for large responses.' },
    { q: 'Walk the DNS resolution order.', a: 'Browser cache → OS cache → hosts file → recursive resolver → root → TLD → authoritative nameserver.' },
    { q: '401 vs 403?', a: '401: not authenticated — I do not know who you are. 403: authenticated but not authorised — I know who you are and you still cannot.' },
    { q: 'Which HTTP methods are idempotent?', a: 'GET, PUT, DELETE (and HEAD/OPTIONS). POST and PATCH are not.' },
    { q: 'PUT vs POST?', a: 'PUT replaces a resource at a known URI and is idempotent. POST creates a new subordinate resource and is not.' },
    { q: 'What does 304 Not Modified mean?', a: 'The cached copy is still valid — the server sends no body, saving bandwidth.' },
    { q: 'Why does TLS use both asymmetric and symmetric crypto?', a: 'Asymmetric solves key distribution but is slow; it is used only to agree a symmetric session key, which then encrypts the bulk data fast.' },
    { q: 'What three guarantees does HTTPS provide?', a: 'Confidentiality (encrypted), integrity (tampering detectable), authentication (certificate proves server identity).' },
    { q: 'Authentication vs authorisation?', a: 'Authentication: who are you. Authorisation: what are you allowed to do.' },
    { q: 'What does ARP do?', a: 'Resolves an IP address to a MAC address on the local link — Layer 3 to Layer 2.' },
    { q: 'What transport does HTTP/3 use?', a: 'QUIC, which runs over UDP and re-implements reliability in userspace to avoid TCP head-of-line blocking.' },
  ],
};
