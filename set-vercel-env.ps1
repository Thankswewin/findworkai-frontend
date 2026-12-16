# Configure environment values interactively. No credentials are stored here.
# Select a deployment environment explicitly before changing its settings.
param(
    [ValidateSet("development", "preview", "production")]
    [string]$Environment = "preview"
)

$names = @(
    "NEXT_PUBLIC_API_URL",
    "NEXTAUTH_URL",
    "NEXTAUTH_SECRET",
    "OPENROUTER_API_KEY",
    "OPENROUTER_MODEL"
)

foreach ($name in $names) {
    Write-Host "Configure $name for $Environment using Vercel's prompt."
    npx vercel env add $name $Environment
    if ($LASTEXITCODE -ne 0) {
        throw "Vercel could not configure $name. No deployment was started."
    }
}
