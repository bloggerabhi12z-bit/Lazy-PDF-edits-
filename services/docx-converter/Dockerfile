FROM node:22-bookworm-slim

# Install LibreOffice and fonts needed for Word-to-PDF conversion
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer \
    libreoffice-calc \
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

ENV NODE_ENV=production
ENV PORT=8081

EXPOSE 8081

USER node

CMD ["node", "server.mjs"]