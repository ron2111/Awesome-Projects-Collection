$(document).ready(function () {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    const byte = new Uint8Array(1);
    const limit = 256 - (256 % alphabet.length);

    $(".gen-pass-form").submit(function (event) {
        event.preventDefault();
        const length = Number($("#digit").val());
        if (!Number.isInteger(length) || length < 1 || length > 256) {
            $(".notice").removeClass("d-none").text("Enter a password length from 1 to 256.");
            return;
        }
        if (!globalThis.crypto?.getRandomValues) {
            $(".notice").removeClass("d-none").text("Secure random generation is unavailable.");
            return;
        }

        let password = "";
        while (password.length < length) {
            crypto.getRandomValues(byte);
            if (byte[0] < limit) {
                password += alphabet[byte[0] % alphabet.length];
            }
        }
        $(".notice").addClass("d-none").text("");
        $("#password").val(password);
    });
});
