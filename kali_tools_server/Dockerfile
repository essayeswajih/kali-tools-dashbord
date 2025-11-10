FROM python:3.11-slim

# Install Kali tools with MODERN GPG key import
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        gnupg \
        lsb-release && \
    mkdir -p /etc/apt/keyrings && \
    curl -fsSL https://archive.kali.org/archive-key.asc | \
        gpg --dearmor -o /etc/apt/keyrings/kali-archive-keyring.gpg && \
    echo "deb [signed-by=/etc/apt/keyrings/kali-archive-keyring.gpg] \
        http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware" > \
        /etc/apt/sources.list.d/kali.list && \
    apt-get update && \
    apt-get install -y --no-install-recommends \
        nmap \
        sqlmap \
        nikto \
        gobuster \
        hydra \
        john \
        hashcat \
        curl \
        wget \
        procps \
        iputils-ping \
        netcat-traditional \
        dnsutils \
    && rm -rf /var/lib/apt/lists/* \
        /etc/apt/sources.list.d/kali.list \
        /etc/apt/keyrings/kali-archive-keyring.gpg

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "run.py", "--port", "5000"]