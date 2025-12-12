// Simulasi data real-time (tanpa API)
function random(min, max) {
    return (Math.random() * (max - min) + min).toFixed(2);
}

function updateMarket() {
    document.getElementById("ihsg").innerText = random(6900, 7200);
    document.getElementById("usd").innerText = random(15000, 15500);
    document.getElementById("emas").innerText = random(950000, 1100000) + " / gram";
}

updateMarket();
setInterval(updateMarket, 1000); // update setiap 1 detik
