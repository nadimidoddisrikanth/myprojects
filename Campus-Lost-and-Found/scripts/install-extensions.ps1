$extensions = @(
    "vmware.vscode-spring-boot",
    "vscjava.vscode-spring-boot-dashboard",
    "vscjava.vscode-spring-initializr",
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "dsznajder.es7-react-js-snippets",
    "formulahendry.auto-rename-tag",
    "humao.rest-client"
)

foreach ($ext in $extensions) {
    Write-Host "Installing extension: $ext ..."
    & "code.cmd" --install-extension $ext --force
}
Write-Host "All extensions successfully processed!"
