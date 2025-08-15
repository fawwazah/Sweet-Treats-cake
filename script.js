let cart = [];

function addToCart(product) {
    cart.push(product);
    alert(product + " ditambahkan ke keranjang!");
}

function checkout() {
    if (cart.length === 0) {
        alert("Keranjang kosong!");
        return;
    }
    const message = "Saya ingin membeli: " + cart.join(", ");
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
}

function sendFeedback(event) {
    event.preventDefault();
    alert("Terima kasih atas masukan Anda!");
}
