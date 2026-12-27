# Assisted Combat for GM Desk

Test build for Foundry V14 and D&D 5e 5.3.3. Install separately with this manifest.

https://raw.githubusercontent.com/timberpruett/gm-desk/assisted-combat-test/desk-assist/module.json

1. Assign the player their imported character with Owner permission. Put a spare NPC token on the map and keep its actor permissions at None for players.
2. The player opens **Actions → Targets** or uses Foundry’s normal targeting controls. Verify the target names, then choose a weapon, spell, feature or item. Each choice starts the native activity once. Use its prompts and chat card to roll the attack and damage. Cancel and reopen if the selected spell level or resource cost is wrong.
3. As GM, verify the attack hit or resolve the save. **Select exactly one recipient token on the map** using the token selection tool. Player targeting and GM token selection are separate.
4. On the damage or healing roll in chat, click **GM · Review roll**. Check the recipient and HP. Choose **Apply roll**, **Half**, **Skip this target** or **Cancel**. For multiple targets, select and review each separately. Check the resulting HP and the player’s resource count.

## Before live play

Try a miss, a resistant NPC, a heal and a spell slot on a spare character. The system handles typed rolls, resistances and healing. The GM decides hit or miss, saving throws, critical damage and special exceptions. Resolve exceptional amounts with the normal sheet controls. Avoid applying the same roll through both the native controls and the companion.

The Desk checks for duplicate reviews by this browser, GM, world, roll and actor. Different GMs, manual updates, cleared storage or separate chat rolls can bypass that check. Use one reviewing GM. No new enemy HP or AC appears in the player tray. Foundry permissions, native chat cards and other modules still govern what players can see elsewhere.

This is a simulated-test build. Live Forge verification is pending. Disable only the companion to return to GM Desk v1.3.