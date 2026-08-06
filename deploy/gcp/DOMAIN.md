# Connect custom domain (yojnaconnect.prakharkr.online)

## 1. DNS (required)

At your domain DNS provider (where `prakharkr.online` is managed), create:

| Type | Name / Host | Value | TTL |
|------|-------------|-------|-----|
| A | `yojnaconnect` | `34.145.66.210` | 300 |
| A | `www.yojnaconnect` (optional) | `34.145.66.210` | 300 |

Wait until DNS resolves to the VM:

```bash
dig +short yojnaconnect.prakharkr.online
# should print: 34.145.66.210
```

## 2. nginx on the VM

Already configured with:

```nginx
server_name yojnaconnect.prakharkr.online www.yojnaconnect.prakharkr.online _;
```

## 3. HTTPS (after DNS points to the VM)

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yojnaconnect.prakharkr.online -d www.yojnaconnect.prakharkr.online
```

Then open: https://yojnaconnect.prakharkr.online/
