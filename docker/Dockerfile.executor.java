FROM bellsoft/liberica-openjdk-alpine:17

# Install system tools
RUN apk add --no-cache \
    strace

WORKDIR /workspace

# Create non-root user
RUN addgroup -g 1000 executor && \
    adduser -D -u 1000 -G executor -s /bin/sh executor && \
    chown -R executor:executor /workspace

USER executor
