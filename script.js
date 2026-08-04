/* ===========================================================
   TIC TAC TOE MODERN
   Part 1
=========================================================== */

const board = document.getElementById("board");
const statusText = document.getElementById("status");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreDraw = document.getElementById("scoreDraw");

const restartBtn = document.getElementById("restart");
const resetScoreBtn = document.getElementById("resetScore");

const popup = document.getElementById("winnerPopup");
const popupText = document.getElementById("winnerText");
const playAgainBtn = document.getElementById("playAgain");

const gameMode = document.getElementById("gameMode");
const difficulty = document.getElementById("difficulty");

let cells = [];

let currentPlayer = "X";

let gameActive = true;

let gameState = [
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    ""
];

let scores = JSON.parse(localStorage.getItem("tttScores")) || {
    X:0,
    O:0,
    draw:0
};

const winPatterns = [

    [0,1,2],
    [3,4,5],
    [6,7,8],

    [0,3,6],
    [1,4,7],
    [2,5,8],

    [0,4,8],
    [2,4,6]

];

updateScore();

function updateScore(){

    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraw.textContent = scores.draw;

    localStorage.setItem(
        "tttScores",
        JSON.stringify(scores)
    );

}

function initBoard(){

    board.innerHTML="";

    cells=[];

    for(let i=0;i<9;i++){

        const cell=document.createElement("div");

        cell.classList.add("cell");

        cell.dataset.index=i;

        cell.addEventListener("click",handleClick);

        board.appendChild(cell);

        cells.push(cell);

    }

}

function handleClick(e){

    const index=e.target.dataset.index;

    if(!gameActive) return;

    if(gameState[index]!="") return;

    playMove(index,currentPlayer);

    if(gameMode.value==="ai"){

        if(gameActive){

            setTimeout(()=>{

                aiMove();

            },500);

        }

    }

}

function playMove(index,player){

    gameState[index]=player;

    cells[index].textContent=player;

    cells[index].classList.add(
        player.toLowerCase()
    );

    cells[index].style.transform="scale(.8)";

    requestAnimationFrame(()=>{

        cells[index].style.transform="scale(1)";

    });

    if(checkWinner(player)){

        finishGame(player);

        return;

    }

    if(isDraw()){

        finishGame("draw");

        return;

    }

    currentPlayer=
        currentPlayer==="X"
        ?"O"
        :"X";

    statusText.textContent=
        "Giliran Player "+currentPlayer;

}

function checkWinner(player){

    for(const pattern of winPatterns){

        const [a,b,c]=pattern;

        if(

            gameState[a]===player &&
            gameState[b]===player &&
            gameState[c]===player

        ){

            highlightWinner(pattern);

            return true;

        }

    }

    return false;

}

function highlightWinner(pattern){

    pattern.forEach(index=>{

        cells[index].style.boxShadow=
            "0 0 25px #00e5ff";

        cells[index].style.background=
            "rgba(0,229,255,.25)";

    });

}

function isDraw(){

    return !gameState.includes("");

}

function finishGame(result){

    gameActive=false;

    popup.classList.remove("hidden");

    if(result==="draw"){

        popupText.textContent="🤝 Draw";

        scores.draw++;

    }else{

        popupText.textContent=
            "🏆 Player "+result+" Menang!";

        scores[result]++;

    }

    updateScore();

}

playAgainBtn.onclick=()=>{

    resetBoard();

};

restartBtn.onclick=()=>{

    resetBoard();

};

function resetBoard(){

    popup.classList.add("hidden");

    currentPlayer="X";

    gameActive=true;

    statusText.textContent=
        "Giliran Player X";

    gameState=[
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
    ];

    initBoard();

}

resetScoreBtn.onclick=()=>{

    if(confirm("Reset semua score?")){

        scores={
            X:0,
            O:0,
            draw:0
        };

        updateScore();

    }

};

/* =======================================================
   AI
======================================================= */

function aiMove(){

    if(gameMode.value!=="ai") return;

    if(!gameActive) return;

    if(currentPlayer!=="O") return;

    let move;

    switch(difficulty.value){

        case "easy":

            move=randomMove();

            break;

        case "medium":

            if(Math.random()<0.5){

                move=randomMove();

            }else{

                move=bestMove();

            }

            break;

        default:

            move=bestMove();

    }

    playMove(move,"O");

}

function randomMove(){

    let available=[];

    gameState.forEach((cell,index)=>{

        if(cell===""){

            available.push(index);

        }

    });

    return available[
        Math.floor(
            Math.random()*available.length
        )
    ];

}

/* =====================================================
   MINIMAX
===================================================== */

function bestMove(){

    let bestScore=-Infinity;

    let move;

    for(let i=0;i<9;i++){

        if(gameState[i]==""){

            gameState[i]="O";

            let score=minimax(
                gameState,
                0,
                false
            );

            gameState[i]="";

            if(score>bestScore){

                bestScore=score;

                move=i;

            }

        }

    }

    return move;

}

function minimax(boardState,depth,isMaximizing){

    if(checkStaticWinner(boardState,"O"))
        return 10-depth;

    if(checkStaticWinner(boardState,"X"))
        return depth-10;

    if(!boardState.includes(""))
        return 0;

    if(isMaximizing){

        let best=-Infinity;

        for(let i=0;i<9;i++){

            if(boardState[i]==""){

                boardState[i]="O";

                let score=minimax(
                    boardState,
                    depth+1,
                    false
                );

                boardState[i]="";

                best=Math.max(
                    score,
                    best
                );

            }

        }

        return best;

    }else{

        let best=Infinity;

        for(let i=0;i<9;i++){

            if(boardState[i]==""){

                boardState[i]="X";

                let score=minimax(
                    boardState,
                    depth+1,
                    true
                );

                boardState[i]="";

                best=Math.min(
                    score,
                    best
                );

            }

        }

        return best;

    }

}

function checkStaticWinner(state,player){

    for(const pattern of winPatterns){

        const[a,b,c]=pattern;

        if(

            state[a]===player &&
            state[b]===player &&
            state[c]===player

        ){

            return true;

        }

    }

    return false;

}

initBoard();