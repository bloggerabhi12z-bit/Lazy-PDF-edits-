FROM node:22-bookworm-slim

# Install LibreOffice and fonts needed for Word-to-PDF conversion
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer \
    libreoffice-calc \
    libreoffice-impress \
    python3-uno \
    poppler-utils \
    fontconfig \
    fonts-crosextra-carlito \
    fonts-crosextra-caladea \
    fonts-liberation \
    fonts-noto-core \
    fonts-dejavu-core \
    fonts-freefont-ttf \
    fonts-opensymbol \
    fonts-symbola \
    fonts-lohit-deva \
    fonts-sil-abyssinica \
    fonts-sil-nuosusil \
    fonts-tlwg-loma \
    xfonts-base \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY server.mjs ./server.mjs
COPY excel_layout.py ./excel_layout.py
COPY fonts.conf /etc/fonts/conf.d/99-lazypdf-office.conf

# Fail the image build rather than silently deploy incorrect Office font metrics.
RUN fc-cache -f && \
    test "$(fc-match -f '%{family}' Calibri)" = "Carlito" && \
    test "$(fc-match -f '%{family}' Cambria)" = "Caladea" && \
    test "$(fc-match -f '%{family}' 'Arial')" = "Liberation Sans" && \
    test "$(fc-match -f '%{family}' 'Times New Roman')" = "Liberation Serif" && \
    test "$(fc-match -f '%{family}' 'Courier New')" = "Liberation Mono"

# Debian python3-uno is installed for system Python. Import uno first to
# register the com.sun.star import hook; fail the build if unavailable.
RUN /usr/bin/python3 -c "import uno; from com.sun.star.sheet.CellFlags import STRING; from com.sun.star.beans import PropertyValue"

ENV NODE_ENV=production
ENV PORT=8081

EXPOSE 8081

# Initialize a clean profile using a synthetic document at image build time.
# Each conversion copies this profile to its own private temporary directory.
RUN mkdir -p /opt/lazypdf-profile && chown node:node /opt/lazypdf-profile
USER node
RUN set -eu; seed="$(mktemp -d)"; \
    printf '%s' '{\rtf1\ansi LazyPDF profile initialization}' > "$seed/seed.rtf"; \
    libreoffice -env:UserInstallation=file:///opt/lazypdf-profile --headless --norestore --nodefault --nofirststartwizard --convert-to pdf --outdir "$seed" "$seed/seed.rtf" >/dev/null; \
    test -s "$seed/seed.pdf"; \
    rm -rf "$seed"

CMD ["node", "server.mjs"]