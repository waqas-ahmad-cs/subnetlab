# SubnetLab — IPv4 Subnet Calculator

A small, fast IPv4 subnet calculator built with plain HTML, CSS and JavaScript — no frameworks, no build step.

Enter any IPv4 address, drag the CIDR prefix slider, and instantly see:

- Network and broadcast addresses
- Subnet mask and wildcard mask
- First and last usable host
- Usable host count and total addresses
- IP class and address type (private / public / loopback / multicast…)
- A colour-coded binary view showing network bits vs host bits
- A plain-language explanation of the result
- One-click copy of the full result, preset examples and a random-IP button

Edge cases handled: `/0`, `/31` point-to-point links (RFC 3021), `/32` host routes, and invalid input with a clear error message. The core subnet math lives in `subnet.js` as pure functions, verified against known subnetting examples in Node.

## Run it

Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Why I built it

Subnetting is a core topic in my computer networks studies (CCNA: Introduction to Networks). Building the calculator forced me to really understand bitwise AND, masks and host ranges instead of just memorising tables.

**Waqas Ahmad** — BS Computer Science, City University of Science and Information Technology (CUSIT), Peshawar.
[GitHub](https://github.com/waqas-ahmad-cs) · [LinkedIn](https://www.linkedin.com/in/waqas-ahmad-92169a293/)
