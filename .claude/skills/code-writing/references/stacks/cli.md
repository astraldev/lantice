# Command-line tools

Rules for CLIs. The general rules still apply.

- **citty, commands:** Build the CLI on citty. One `defineCommand` per command, each in its own file under `commands/`, loaded lazily from the entry's `subCommands`.
- **command descriptions:** A command's description says what it gives, without repeating the command's name. `deploy`: "Ship the current build to the chosen environment", not "Deploy the app".
- **argument types:** Type a shared argument with the CLI library's own type, not `as const`.
