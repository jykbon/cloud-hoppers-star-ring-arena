# Cloud Hoppers · Orbit

[Play Orbit in your browser](https://jykbon.github.io/cloud-hoppers-star-ring-arena/)  ·  [MIT License](LICENSE)  ·  JAYBON

Two players share one goal. Every eight seconds it moves. Get the last touch on the star before it enters the gold ring. Most points after 55 seconds wins. A level score is a draw.

## Play now

Open [index.html](index.html) in a current Chromium browser. Double-clicking the downloaded file works offline. The game is silent. It needs no account, installation, server, remote assets or network calls.

**Two people at one keyboard**  Choose **2P Duel** and **Orbit**. Press **W** and **↑** once each, in either order. Look for both ready signs and GO. You can take turns checking in. The match clock waits for both players.

| Seat | Move | Join and jump | Reflector |
| --- | --- | --- | --- |
| Blue 1P | A / D | W | F |
| Red 2P | ← / → | ↑ | L |

**One judge**  Click **Solo vs AI**, then move or jump. Use either set of movement keys and F to defend. AI difficulty is adjustable before play. The other three modes are two people against two bots, one person with an AI teammate against two bots, and two people on opposite teams with an AI teammate each.

**Touch**  Turn the device sideways. Touch devices and narrow screens open in solo mode. Steer with the stick and tap Jump. For two people choose 2P Duel and tap both players’ Jump buttons. Full screen depends on browser support. A wide keyboard setup is recommended for the booth. Check the physical keyboard for simultaneous key limits before the event.

## Read the play

- **Gold is live.** The violet dotted ring previews the next location 2.5 seconds ahead. Beat the other player to the landing spot or wait for a last-second interception. A ring shifting onto the star gives no point.
- **Jump off a rival’s trail.** A normal jump leaves a short-lived spring that another player can use once. Break ice with the star to open a temporary route. Take the upper Drill or the lower Dash at a pickup station.
- **Spend three hits.** Separate contacts bank charges with no gameplay cap. A successful cast costs exactly three. The three-second arc faces the star when cast and repels opposing shots from that angle. A team shares the active wall and two-second recovery. Blocking alone earns no charge. A goal preserves unused charges.
- **Side goals** switches to two fixed targets. Drive the star into the opposite goal. Your wall guards your own goal.

## Run a booth

The two-player keyboard setup opens directly on Orbit. A single check-in expires after 15 seconds. P or Escape pauses play. R cannot erase a live round. Pause first to use R for a reset.

At the result, **Rematch** keeps the match settings. The alternative goal button changes the target for the next match. **Next pair** at pause or results clears the score, wall charges, temporary effects and both confirmations, then restores the default Orbit duel. The display language stays selected. No player names, scores or identifiers are saved. Multiplayer is local to one device.

## Build and test

The included HTML is ready to play. All art is drawn from code and inline SVG. To rebuild from this directory use Python 3.10+ and to run the JavaScript tests use Node.js 20+. The build and tests use the standard libraries.

```sh
python build.py
python test_build.py
node --test tests/booth.test.js tests/game.test.js
```

The Python builder generates both seats’ input codes and labels from one table and rejects overlapping controls. It then combines the template, styles and scripts into a single file with outbound connections disabled.

| File | Role |
| --- | --- |
| src/page.html, src/style.css | Booth layout, touch controls and inline icons |
| src/booth.js, src/app.js | Independent check-in, input handling, HUD and handoff |
| src/engine.js, src/orbit.js, src/frost.js | Fixed-step physics, AI, goal attribution, ice and pickups |
| src/art.js | Canvas characters, arena, previews and effects |
| build.py, test_build.py, tests/ | Offline bundle and repeatable checks |

## How the booth update was made

An early movement from one seat could start the timer while a second visitor was learning the keys. The ready check now runs separately from the match clock. The handoff action also restores a predictable setup between pairs.

PyCharm 2026.3.2 command-line inspection identified invalid elements inside both touch wall buttons. The button content and its CSS were corrected and checked again in a fresh copy. The IDE formatter processed the builder, the ready gate and the input controller. PyCharm’s bundled unittest runner executed five Python checks covering the generated controls and the standalone HTML. Codex assisted with implementation, tests and documentation.

The checks establish behavior under scripted inputs. The practical booth test is whether two new visitors can start, read the next ring and hand off without instructions.

## License

Copyright (c) 2026 JAYBON. Distributed under the [MIT License](LICENSE).
