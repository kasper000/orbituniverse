// ======================================================
// ORBIT UNIVERSE
// ======================================================


// ======================================================
// TON CONNECT
// ======================================================

const tonConnectUI = new TON_CONNECT_UI.TonConnectUI({

    manifestUrl:
        "https://orbituniverse.netlify.app/tonconnect-manifest.json",

    buttonRootId:
        "ton-connect"

});


tonConnectUI.uiOptions = {
    uiPreferences: {
        theme: "DARK"
    }
};


let currentWallet = null;


// ======================================================
// PAYMENT
// ======================================================

const PAYMENT_ADDRESS =
    "UQCZVBn3IKZ4fdBv8m1UBtOrUixbvD4_-KzYoDSeBDyD8nSQ";

// 0.01 TON = 10,000,000 nanoton
const RETRY_PRICE =
    "10000000";


// ======================================================
// WALLET STATUS
// ======================================================

tonConnectUI.onStatusChange((wallet) => {

    const addressElement =
        document.getElementById("walletAddress");

    if (!wallet) {

        currentWallet = null;

        if (addressElement) {
            addressElement.textContent =
                "NOT CONNECTED";
        }

        return;
    }

    currentWallet =
        wallet.account.address;

    const shortAddress =
        currentWallet.slice(0, 6) +
        "..." +
        currentWallet.slice(-6);

    if (addressElement) {
        addressElement.textContent =
            shortAddress;
    }

    saveLeaderboardPlayer();

});


// ======================================================
// CANVAS
// ======================================================

const canvas =
    document.getElementById("gameCanvas");

const ctx =
    canvas.getContext("2d");


const orbitLogo =
    new Image();

orbitLogo.src =
    "orbit-logo.png";


const startScreen =
    document.getElementById("startScreen");

const gameOverScreen =
    document.getElementById("gameOver");


const playButton =
    document.getElementById("playButton");

const retryButton =
    document.getElementById("retryButton");

const freeRetryButton =
    document.getElementById("freeRetryButton");


const scoreElement =
    document.getElementById("score");

const energyElement =
    document.getElementById("energy");

const shieldElement =
    document.getElementById("shield");

const finalScoreElement =
    document.getElementById("finalScore");


// ======================================================
// GAME VARIABLES
// ======================================================

let width = 0;
let height = 0;

let running = false;

let score = 0;

let energy = 0;

let shield = 100;

let lastTime = 0;

let asteroidTimer = 0;

let energyTimer = 0;


const keys = {};

const stars = [];

const asteroids = [];

const particles = [];

const energies = [];


// ======================================================
// MOBILE
// ======================================================

let touchActive = false;

let touchX = 0;

let touchY = 0;


function updateTouchPosition(touch) {

    const rect =
        canvas.getBoundingClientRect();

    touchX =
        touch.clientX - rect.left;

    touchY =
        touch.clientY - rect.top;
}


canvas.addEventListener(
    "touchstart",
    (event) => {

        event.preventDefault();

        if (!running) return;

        touchActive = true;

        updateTouchPosition(
            event.touches[0]
        );

    },
    { passive: false }
);


canvas.addEventListener(
    "touchmove",
    (event) => {

        event.preventDefault();

        if (!running || !touchActive) {
            return;
        }

        updateTouchPosition(
            event.touches[0]
        );

    },
    { passive: false }
);


canvas.addEventListener(
    "touchend",
    (event) => {

        event.preventDefault();

        touchActive = false;

    },
    { passive: false }
);


canvas.addEventListener(
    "touchcancel",
    () => {

        touchActive = false;

    }
);


document.addEventListener(
    "touchmove",
    (event) => {

        if (running) {
            event.preventDefault();
        }

    },
    { passive: false }
);


// ======================================================
// CANVAS
// ======================================================

function resizeCanvas() {

    width =
        window.innerWidth;

    height =
        window.innerHeight;

    canvas.width =
        width;

    canvas.height =
        height;

    canvas.style.width =
        "100vw";

    canvas.style.height =
        "100vh";

    createStars();

    if (player) {

        player.x =
            Math.max(
                30,
                Math.min(
                    width - 30,
                    player.x
                )
            );

        player.y =
            Math.max(
                50,
                Math.min(
                    height - 40,
                    player.y
                )
            );
    }
}


window.addEventListener(
    "resize",
    resizeCanvas
);


// ======================================================
// PLAYER
// ======================================================

const player = {

    x: 0,

    y: 0,

    width: 34,

    height: 52,

    speed: 420,

    angle: 0

};


// ======================================================
// KEYBOARD
// ======================================================

window.addEventListener(
    "keydown",
    (event) => {

        const key =
            event.key.toLowerCase();

        keys[key] = true;

        if (
            key === "arrowup" ||
            key === "arrowdown" ||
            key === "arrowleft" ||
            key === "arrowright" ||
            key === " "
        ) {

            event.preventDefault();

        }

    }
);


window.addEventListener(
    "keyup",
    (event) => {

        keys[
            event.key.toLowerCase()
        ] = false;

    }
);


// ======================================================
// STARS
// ======================================================

function createStars() {

    stars.length = 0;

    const amount =
        Math.floor(
            (width * height) / 6000
        );

    for (
        let i = 0;
        i < amount;
        i++
    ) {

        stars.push({

            x:
                Math.random() * width,

            y:
                Math.random() * height,

            size:
                Math.random() * 1.8 + 0.3,

            speed:
                Math.random() * 60 + 20,

            alpha:
                Math.random() * 0.8 + 0.2

        });

    }
}


function updateStars(delta) {

    for (
        const star of stars
    ) {

        star.y +=
            star.speed * delta;

        if (
            star.y > height
        ) {

            star.y = -5;

            star.x =
                Math.random() * width;

        }

    }
}


function drawStars() {

    for (
        const star of stars
    ) {

        ctx.globalAlpha =
            star.alpha;

        ctx.fillStyle =
            "#ffffff";

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.globalAlpha = 1;
}


// ======================================================
// PLAYER DRAW
// ======================================================

function drawPlayer() {

    ctx.save();

    ctx.translate(
        player.x,
        player.y
    );

    ctx.shadowBlur =
        25;

    ctx.shadowColor =
        "#7d5cff";


    // Ship

    ctx.beginPath();

    ctx.moveTo(
        0,
        -28
    );

    ctx.lineTo(
        17,
        22
    );

    ctx.lineTo(
        0,
        16
    );

    ctx.lineTo(
        -17,
        22
    );

    ctx.closePath();

    ctx.fillStyle =
        "#eeeeff";

    ctx.fill();


    // Window

    ctx.shadowBlur =
        10;

    ctx.shadowColor =
        "#66aaff";

    ctx.beginPath();

    ctx.arc(
        0,
        -7,
        6,
        0,
        Math.PI * 2
    );

    ctx.fillStyle =
        "#5c8cff";

    ctx.fill();


    // Engine

    ctx.shadowBlur =
        20;

    ctx.shadowColor =
        "#a14dff";

    ctx.beginPath();

    ctx.moveTo(
        -7,
        17
    );

    ctx.lineTo(
        0,
        32 +
        Math.random() * 8
    );

    ctx.lineTo(
        7,
        17
    );

    ctx.closePath();

    ctx.fillStyle =
        "#9b4dff";

    ctx.fill();

    ctx.restore();
}


// ======================================================
// ASTEROIDS
// ======================================================

function spawnAsteroid() {

    const radius =
        Math.random() * 18 + 18;

    asteroids.push({

        x:
            Math.random() * width,

        y:
            -radius,

        radius,

        speed:
            Math.random() * 140 + 160,

        rotation:
            Math.random() *
            Math.PI *
            2,

        rotationSpeed:
            Math.random() * 2 - 1

    });

}


function updateAsteroids(delta) {

    for (
        let i =
            asteroids.length - 1;

        i >= 0;

        i--
    ) {

        const asteroid =
            asteroids[i];

        asteroid.y +=
            asteroid.speed * delta;

        asteroid.rotation +=
            asteroid.rotationSpeed * delta;


        const dx =
            asteroid.x -
            player.x;

        const dy =
            asteroid.y -
            player.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );


        if (
            distance <
            asteroid.radius + 20
        ) {

            damagePlayer();

            createExplosion(
                asteroid.x,
                asteroid.y
            );

            asteroids.splice(
                i,
                1
            );

            continue;
        }


        if (
            asteroid.y >
            height +
            asteroid.radius
        ) {

            asteroids.splice(
                i,
                1
            );

            score += 10;

            updateHUD();

        }

    }

}


function drawAsteroids() {

    for (
        const asteroid of asteroids
    ) {

        ctx.save();

        ctx.translate(
            asteroid.x,
            asteroid.y
        );

        ctx.rotate(
            asteroid.rotation
        );

        ctx.shadowBlur =
            12;

        ctx.shadowColor =
            "rgba(150,100,255,0.4)";

        ctx.fillStyle =
            "#252535";

        ctx.strokeStyle =
            "#5b5875";

        ctx.lineWidth = 2;

        ctx.beginPath();

        const points = 9;

        for (
            let i = 0;
            i < points;
            i++
        ) {

            const angle =
                (
                    Math.PI * 2 /
                    points
                ) * i;

            const randomRadius =
                asteroid.radius *
                (
                    0.75 +
                    Math.random() * 0.3
                );

            const x =
                Math.cos(angle) *
                randomRadius;

            const y =
                Math.sin(angle) *
                randomRadius;

            if (i === 0) {

                ctx.moveTo(
                    x,
                    y
                );

            } else {

                ctx.lineTo(
                    x,
                    y
                );

            }

        }

        ctx.closePath();

        ctx.fill();

        ctx.stroke();

        ctx.restore();

    }

}


// ======================================================
// ORBIT COINS
// ======================================================

function spawnEnergy() {

    energies.push({

        x:
            Math.random() * width,

        y: -20,

        radius: 25,

        speed: 120,

        rotation: 0

    });

}


function updateEnergy(delta) {

    for (
        let i =
            energies.length - 1;

        i >= 0;

        i--
    ) {

        const item =
            energies[i];

        item.y +=
            item.speed * delta;

        item.rotation +=
            delta * 3;


        const dx =
            item.x -
            player.x;

        const dy =
            item.y -
            player.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );


        if (
            distance < 30
        ) {

            energy++;

            score += 25;

            createEnergyParticles(
                item.x,
                item.y
            );

            energies.splice(
                i,
                1
            );

            updateHUD();

            continue;

        }


        if (
            item.y >
            height + 30
        ) {

            energies.splice(
                i,
                1
            );

        }

    }

}


function drawEnergy() {

    for (
        const item of energies
    ) {

        ctx.save();

        ctx.translate(
            item.x,
            item.y
        );

        ctx.rotate(
            item.rotation
        );

        ctx.shadowBlur =
            25;

        ctx.shadowColor =
            "#159cff";


        if (
            orbitLogo.complete
        ) {

            ctx.drawImage(

                orbitLogo,

                256,
                0,

                768,
                768,

                -25,
                -25,

                50,
                50

            );

        }


        ctx.restore();

    }

}


// ======================================================
// DAMAGE
// ======================================================

function damagePlayer() {

    shield -= 25;

    if (
        shield < 0
    ) {

        shield = 0;

    }

    updateHUD();

    if (
        shield <= 0
    ) {

        endGame();

    }

}


// ======================================================
// PARTICLES
// ======================================================

function createExplosion(
    x,
    y
) {

    for (
        let i = 0;
        i < 30;
        i++
    ) {

        const angle =
            Math.random() *
            Math.PI * 2;

        const speed =
            Math.random() *
            180 +
            50;

        particles.push({

            x,
            y,

            vx:
                Math.cos(angle) *
                speed,

            vy:
                Math.sin(angle) *
                speed,

            life: 1,

            size:
                Math.random() *
                4 +
                1

        });

    }

}


function createEnergyParticles(
    x,
    y
) {

    for (
        let i = 0;
        i < 15;
        i++
    ) {

        const angle =
            Math.random() *
            Math.PI * 2;

        const speed =
            Math.random() *
            100 +
            30;

        particles.push({

            x,
            y,

            vx:
                Math.cos(angle) *
                speed,

            vy:
                Math.sin(angle) *
                speed,

            life: 1,

            size: 2

        });

    }

}


function updateParticles(
    delta
) {

    for (
        let i =
            particles.length - 1;

        i >= 0;

        i--
    ) {

        const particle =
            particles[i];

        particle.x +=
            particle.vx * delta;

        particle.y +=
            particle.vy * delta;

        particle.life -=
            delta * 2;

        if (
            particle.life <= 0
        ) {

            particles.splice(
                i,
                1
            );

        }

    }

}


function drawParticles() {

    for (
        const particle of particles
    ) {

        ctx.globalAlpha =
            particle.life;

        ctx.fillStyle =
            "#a875ff";

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.globalAlpha = 1;

}


// ======================================================
// HUD
// ======================================================

function updateHUD() {

    if (scoreElement) {

        scoreElement.textContent =
            score;

    }


    if (energyElement) {

        energyElement.textContent =
            energy;

    }


    if (shieldElement) {

        shieldElement.textContent =
            shield;

    }

}


// ======================================================
// PLAYER MOVEMENT
// ======================================================

function updatePlayer(delta) {

    let dx = 0;

    let dy = 0;


    if (
        keys["a"] ||
        keys["arrowleft"]
    ) {

        dx -= 1;

    }


    if (
        keys["d"] ||
        keys["arrowright"]
    ) {

        dx += 1;

    }


    if (
        keys["w"] ||
        keys["arrowup"]
    ) {

        dy -= 1;

    }


    if (
        keys["s"] ||
        keys["arrowdown"]
    ) {

        dy += 1;

    }


    if (
        touchActive
    ) {

        const differenceX =
            touchX -
            player.x;

        const differenceY =
            touchY -
            player.y;

        const distance =
            Math.sqrt(
                differenceX *
                differenceX +
                differenceY *
                differenceY
            );


        if (
            distance > 10
        ) {

            dx +=
                differenceX /
                distance;

            dy +=
                differenceY /
                distance;

        }

    }


    const length =
        Math.sqrt(
            dx * dx +
            dy * dy
        );


    if (
        length > 1
    ) {

        dx /=
            length;

        dy /=
            length;

    }


    player.x +=
        dx *
        player.speed *
        delta;

    player.y +=
        dy *
        player.speed *
        delta;


    player.x =
        Math.max(
            30,
            Math.min(
                width - 30,
                player.x
            )
        );


    player.y =
        Math.max(
            50,
            Math.min(
                height - 40,
                player.y
            )
        );

}


// ======================================================
// GAME LOOP
// ======================================================

function gameLoop(timestamp) {

    if (!running) {
        return;
    }


    const delta =
        Math.min(
            (
                timestamp -
                lastTime
            ) / 1000,
            0.05
        );


    lastTime =
        timestamp;


    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    updateStars(delta);

    updatePlayer(delta);

    updateAsteroids(delta);

    updateEnergy(delta);

    updateParticles(delta);


    drawStars();

    drawEnergy();

    drawAsteroids();

    drawParticles();

    drawPlayer();


    asteroidTimer +=
        delta;

    energyTimer +=
        delta;


    if (
        asteroidTimer > 0.75
    ) {

        spawnAsteroid();

        asteroidTimer = 0;

    }


    if (
        energyTimer > 2.5
    ) {

        spawnEnergy();

        energyTimer = 0;

    }


    requestAnimationFrame(
        gameLoop
    );

}


// ======================================================
// START
// ======================================================

function startGame() {

    startScreen.style.display =
        "none";

    gameOverScreen.style.display =
        "none";


    score = 0;

    energy = 0;

    shield = 100;


    asteroidTimer = 0;

    energyTimer = 0;


    asteroids.length = 0;

    energies.length = 0;

    particles.length = 0;


    player.x =
        width / 2;

    player.y =
        height - 120;


    updateHUD();


    running = true;

    touchActive = false;


    lastTime =
        performance.now();


    requestAnimationFrame(
        gameLoop
    );

}


// ======================================================
// GAME OVER
// ======================================================

function endGame() {

    running = false;

    touchActive = false;


    saveGameResult();


    if (finalScoreElement) {

        finalScoreElement.textContent =
            `SCORE ${score} • ORBIT COINS ${energy}`;

    }


    gameOverScreen.style.display =
        "flex";

}


// ======================================================
// RETRY PAYMENT
// ======================================================

async function payForRetry() {

    try {

        if (
            !tonConnectUI.connected
        ) {

            await tonConnectUI.openModal();

            return;

        }


        await tonConnectUI.sendTransaction({

            validUntil:
                Math.floor(
                    Date.now() / 1000
                ) + 300,

            messages: [

                {

                    address:
                        PAYMENT_ADDRESS,

                    amount:
                        RETRY_PRICE

                }

            ]

        });


        startGame();


    } catch (error) {

        console.error(
            "TON transaction failed:",
            error
        );

        alert(
            "Transaction cancelled."
        );

    }

}


// ======================================================
// LEADERBOARD
// ======================================================

function saveLeaderboardPlayer() {

    if (!currentWallet) {
        return;
    }


    const players =
        JSON.parse(
            localStorage.getItem(
                "orbitLeaderboard"
            ) || "[]"
        );


    const existing =
        players.find(
            player =>
                player.wallet ===
                currentWallet
        );


    if (!existing) {

        players.push({

            wallet:
                currentWallet,

            score: 0,

            coins: 0

        });


        localStorage.setItem(

            "orbitLeaderboard",

            JSON.stringify(
                players
            )

        );

    }


    renderLeaderboard();

}


function saveGameResult() {

    if (!currentWallet) {
        return;
    }


    const players =
        JSON.parse(
            localStorage.getItem(
                "orbitLeaderboard"
            ) || "[]"
        );


    const playerData =
        players.find(
            player =>
                player.wallet ===
                currentWallet
        );


    if (!playerData) {
        return;
    }


    playerData.score =
        Math.max(
            playerData.score,
            score
        );


    playerData.coins =
        Math.max(
            playerData.coins,
            energy
        );


    localStorage.setItem(

        "orbitLeaderboard",

        JSON.stringify(
            players
        )

    );


    renderLeaderboard();

}


function renderLeaderboard() {

    const element =
        document.getElementById(
            "leaderboardList"
        );


    if (!element) {
        return;
    }


    const players =
        JSON.parse(
            localStorage.getItem(
                "orbitLeaderboard"
            ) || "[]"
        );


    players.sort(
        (a, b) =>
            b.score - a.score
    );


    element.innerHTML = "";


    players
        .slice(0, 10)
        .forEach(
            (
                playerData,
                index
            ) => {

                const row =
                    document.createElement(
                        "div"
                    );


                const shortWallet =
                    playerData.wallet.slice(
                        0,
                        6
                    ) +
                    "..." +
                    playerData.wallet.slice(
                        -6
                    );


                row.className =
                    "leaderboard-row";


                row.innerHTML = `

                    <span>
                        #${index + 1}
                    </span>

                    <span>
                        ${shortWallet}
                    </span>

                    <span>
                        ${playerData.score}
                    </span>

                `;


                element.appendChild(
                    row
                );

            }
        );

}


// ======================================================
// BUTTONS
// ======================================================

if (playButton) {

    playButton.addEventListener(
        "click",
        startGame
    );

}


if (retryButton) {

    retryButton.addEventListener(
        "click",
        payForRetry
    );

}


if (freeRetryButton) {

    freeRetryButton.addEventListener(
        "click",
        startGame
    );

}


// ======================================================
// DOUBLE TAP PROTECTION
// ======================================================

document.addEventListener(
    "dblclick",
    (event) => {

        if (running) {

            event.preventDefault();

        }

    },
    { passive: false }
);


// ======================================================
// INIT
// ======================================================

resizeCanvas();


player.x =
    width / 2;


player.y =
    height - 120;


updateHUD();


renderLeaderboard();
