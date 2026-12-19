set -e
export PATH=/tmp/chroma-tools/go/bin:$HOME/go/bin:$PATH
rsrc -arch amd64 -ico Chroma.ico -manifest app.manifest -o app.syso
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -ldflags="-s -w -H=windowsgui" -o ../Chroma.exe .
