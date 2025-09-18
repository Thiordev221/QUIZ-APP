const http = 'https://opentdb.com/api.php?amount=10&category=18&type=multiple';
const reponses = document.querySelector('.reponses');
const questions = document.querySelector('.question');
const choix = document.querySelector('.choix');
const scores = document.querySelector('.score');
const next = document.querySelector('.next');
const greatanswer = document.querySelector('.greatanswer');
const scoredisplay = document.querySelector('.scoredisplay');
const etape = document.querySelector('.etape');
const reset = document.querySelector('.reset');
const lesboutons = document.querySelector('.lesboutons');
const progressBar = document.getElementById("progressBar");
const progresscontainer = document.querySelector(".progresscontainer");

const quizes = [];
async function dataFound() {
    const response = await fetch(http);
    const data = await response.json();
    quizes.push(...data.results);
    return quizes;
}
var currentQuestion = 0;
var score = 0;
var cpt = 1;
let tempsParQuestion = 10;   // durée totale en secondes
let tempsRestant;
let interval;

function demarrerTimer() {
    tempsRestant = tempsParQuestion;
    progressBar.style.width = "100%"; // Reset à 100%
    progressBar.classList.remove("bg-danger");
    progressBar.classList.add("bg-success");

    clearInterval(interval);

    interval = setInterval(() => {
        tempsRestant--;

        // Pourcentage restant
        let pourcentage = (tempsRestant / tempsParQuestion) * 100;
        progressBar.style.width = pourcentage + "%";
        progressBar.setAttribute("aria-valuenow", pourcentage);

        // Changer de couleur si proche de 0
        if (tempsRestant <= 5) {
            progressBar.classList.remove("bg-success");
            progressBar.classList.add("bgred");
        }

        if (tempsRestant <= 0) {
            clearInterval(interval);
            bloquerReponses();
            next.click();
        }
    }, 1000);
}

function bloquerReponses() {
    const liste = document.querySelectorAll('.choix li');
    liste.forEach(li => li.style.pointerEvents = "none");
}


dataFound().then(quizes => {
    console.log(quizes);



    function recommencerQuiz() {
        currentQuestion = 0;
        scores.innerHTML = ``;
        scoredisplay.style.display = `flex`;
        etape.style.display = `flex`;
        next.style.display = `block`;
        progressBar.style.display = `block`;
        afficherQuiz();
    }

    function shuffle(array) {
        let currentIndex = array.length, randomIndex;

        // Tant qu'il reste des éléments à mélanger
        while (currentIndex !== 0) {
            // Prend un index au hasard
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;

            // Échange l'élément courant avec l'élément aléatoire
            [array[currentIndex], array[randomIndex]] = [
                array[randomIndex], array[currentIndex]];
        }

        return array;
    }

    function afficherQuiz() {
        
        if (currentQuestion < quizes.length) {
            progresscontainer.style.display = `block`;
            demarrerTimer();
            //afficher la question
            questions.textContent = ``;
            questions.textContent = `${quizes[currentQuestion].question}`;
            //choix des reponses
            const responses_incorrects = quizes[currentQuestion].incorrect_answers
                .map(quiz => {
                    const res = document.createElement('li');
                    res.textContent = quiz;
                    return res;
                });

            const res = document.createElement('li');

            res.textContent = `${quizes[currentQuestion].correct_answer}`;
            const lesReponses = [];
            lesReponses.push(...responses_incorrects);
            lesReponses.push(res);
            //melanger les reponses
            shuffle(lesReponses);
            //integrer les reponses dans le html
            choix.innerHTML = ``;
            lesReponses.forEach(li => choix.appendChild(li));


            // lesReponses.forEach(li=>{
            //     li.addEventListener('click', verifierReponse);
            // });
            const liste = document.querySelectorAll('.choix li');

            function verifierReponse() {
                liste.forEach(li => {
                    li.style.pointerEvents = "none"; // empêche de cliquer à nouveau
                });

                if (this.textContent === quizes[currentQuestion].correct_answer) {
                    this.style.border = '3px solid green';
                    ++score;
                    scoredisplay.textContent = `${score}`;
                } else {
                    this.style.border = '3px solid red';
                    greatanswer.style.display = 'block';
                    greatanswer.classList.add('stylecorrection');
                    greatanswer.innerHTML = '';
                    const correction = quizes[currentQuestion].correct_answer;
                    greatanswer.innerHTML = `<h4><span class="fw-bold ">${correction}</span>  is the great answer</h4>`;

                }
            }

            liste.forEach(li => {
                li.style.setProperty("--box-content", `'${cpt++}'`);
                li.addEventListener('click', verifierReponse);
            });
            // setInterval(verifierReponse, 3000    );

            cpt = 1;
            etape.textContent = `${currentQuestion + 1}/${quizes.length}`;
            lesboutons.style.justifyContent = `space-between`;
            questions.style.padding = `20px`;



        } else {
            progresscontainer.style.display = `none`;
            let meilleurScore = localStorage.getItem("meilleurScore");

            localStorage.setItem("dernierScore", score);
            let dernierScore = localStorage.getItem("dernierScore");

            if (!meilleurScore || score > meilleurScore) {
                localStorage.setItem("meilleurScore", score);
                meilleurScore = score;
            }
            questions.innerHTML = ``;
            choix.innerHTML = ``;
            scores.innerHTML = `<h2>Your score is <span>${dernierScore}</span></h2>
                                <h2>Your best score is <span>${meilleurScore}</span></h2>
                                <p> Do you want to restart the quiz?`;
            next.style.display = `none`;
            questions.style.padding = `0`;
            etape.style.display = `none`;
            scoredisplay.style.display = `none`;
            lesboutons.style.display = `flex`;
            lesboutons.style.justifyContent = `center`;
        }


    }
    function questionSuivant() {
        greatanswer.style.display = 'none';
        ++currentQuestion;
        afficherQuiz();
    }
    next.addEventListener('click', questionSuivant);
    reset.addEventListener('click', recommencerQuiz);
    afficherQuiz();

});
