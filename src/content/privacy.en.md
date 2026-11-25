Pocket Foundry is made by Julio, in Barcelona ([JulioFerrero](https://github.com/JulioFerrero) on GitHub). For
anything about your data, write to [mail@julio.dev](mailto:mail@julio.dev).

## The app

Nothing leaves your phone unless you choose to send it.

**Share results** is off until you say yes. The app asks once, after your first game, and Settings -> Other turns it
off again. While it's on, after each game the app sends the following. When Android closed the app during a game, it
sends them at the app's next start.

- your phone's brand, model and Android version, its GPU, the driver and its version, and Factorio's version;
- the game's settings (resolution, FPS limit, sprites, graphics, Fast CPU), its FPS, how long it drew and how it ended;
- the end of the logs, only when the game didn't end well: it didn't start, failed or stopped with an error, it was
  quit after a minute or more still loading, or Android closed the app during it;
- the app's version, the time, and a random id the app makes for itself, which Settings shows.

**Report**, on the Logs screen, sends the logs shown there, what you write, the contact you give if you'd like an
answer, the same phone details and a separate random id. Only when you tap Send.

Never sent: your saves or their names, your Factorio account, your location, your contacts or any advertising id. The
server doesn't keep your IP address.

With driver downloads on, the driver list and the drivers come from GitHub, which sees your IP address as it does for
any download ([GitHub's privacy statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)).

## Why, and where it goes

Results and reports help me fix problems and pick the right driver for each phone. They're sent because you agreed
(GDPR article 6(1)(a)), and you can change your mind at any time in Settings.

They go to reports.pocketfoundry.dev, which I run with the open-source [Acrarium](https://github.com/F43nd1r/Acrarium)
on a server rented from netcup in Germany. Nobody else gets them, and nothing is sold or used for ads. I may publish
totals, like the FPS a GPU gets with a driver, never the ids.

## How long

Results are deleted after 12 months, reports and their logs after 6 months. Turning sharing off doesn't delete what
was already sent: ask me and I will.

## Your rights

You can ask to see your data, correct it, get a copy or have it deleted: write to
[mail@julio.dev](mailto:mail@julio.dev) with the id from Settings, or the report number the app showed. If you're
not happy with how I handle it, you can complain to your data protection authority (in Spain, the
[AEPD](https://www.aepd.es)).

## This website

No cookies, no analytics, no trackers: its fonts and pictures come from this site. It's hosted on GitHub Pages, and
GitHub records visitors' IP addresses to keep the service safe
([GitHub's privacy statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)).
Links to GitHub, Obtainium and factorio.com lead to those sites and their own rules.

## GitHub issues

What you post in an issue on GitHub is public, under GitHub's rules. The app's GitHub button opens one; Report sends
privately instead.

Last updated: 25 November 2026.
