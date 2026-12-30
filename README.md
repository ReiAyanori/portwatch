# PortWatch Top 10

```cmd
curl.exe -fsS https://reiayanori.github.io/portwatch/top10.txt
```

The text snapshot shows runner name, progress score, FPS, VRAM, and RAM. It uses [PortWatch Lab's community data](https://portwatch-vi.xyz/data/community.json) and the [AmericasLauncher Port Status ranking rules](https://github.com/ReiAyanori/AmericasLauncher/blob/474e8ed9f7510ceabb30972c4018d21c1f91a37c/src/AmericasLauncher/Services/PortStatusService.cs). The percentage is the Lab's score. Dashes represent missing metrics.

GitHub Actions runs approximately every 15 minutes. The first line shows the source data timestamp in UTC. A failed refresh leaves the last successful Pages deployment available. GitHub may disable the schedule after 60 days of repository inactivity. The workflow can be run manually from the Actions tab.
