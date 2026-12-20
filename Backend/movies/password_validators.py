from django.core.exceptions import ValidationError


class UppercaseCharacterValidator:
    """Require at least one uppercase letter in account passwords."""

    def validate(self, password, user=None):
        if not any(character.isupper() for character in password):
            raise ValidationError("Your password must include at least one uppercase letter.")

    def get_help_text(self):
        return "Your password must include at least one uppercase letter."


class SpecialCharacterValidator:
    """Require at least one non-alphanumeric, non-whitespace symbol."""

    def validate(self, password, user=None):
        if not any(not character.isalnum() and not character.isspace() for character in password):
            raise ValidationError("Your password must include at least one special symbol, such as ! or #.")

    def get_help_text(self):
        return "Your password must include at least one special symbol, such as ! or #."
