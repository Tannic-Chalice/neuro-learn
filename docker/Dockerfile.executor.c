FROM gcc:12-bookworm

# Install debugging and tracing tools
RUN apt-get update && apt-get install -y \
    strace \
    valgrind \
    gdb \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /workspace

# Create non-root user for security
RUN useradd -m -u 1000 -s /bin/bash executor && \
    chown -R executor:executor /workspace

USER executor

# Set resource limits
ENV MEMORY_LIMIT=512m
ENV CPU_QUOTA=50000
