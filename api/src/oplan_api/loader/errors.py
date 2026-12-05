"""Errors the bank loader reports to the person running it."""


class LoaderError(Exception):
    """A problem that stops the load, with a message meant for the console."""


class BankFormatError(LoaderError):
    """A bank file is missing, is not JSON, or lacks a key its format needs."""


class BankValidationError(LoaderError):
    """The bank failed one or more checks. Nothing was written."""

    def __init__(self, problems: list[str]) -> None:
        self.problems = problems
        super().__init__(f"the bank failed {len(problems)} check(s)")
