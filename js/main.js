const portal = document.getElementById('portal-overlay')

function openPortal(callback) {
    portal.classList.add('active')

    setTimeout(function() {
        portal.classList.add('expand')
    }, 800)

    setTimeout(function() {
        portal.classList.remove('expand')
        portal.classList.remove('active')
        if (callback) {
            callback()
        }
    }, 1400)
}

const universeLabel = document.getElementById('universe')
const universeBtns = document.querySelectorAll('.universe-btn')

let currentUniverse = 'C-137'

function switchUniverse(universe) {
    currentUniverse = universe

    if (universe === 'C-137') {
        universeLabel.textContent = 'C-137'
    } else if (universe === 'Citadel') {
        universeLabel.textContent = 'The Citadel'
    } else if (universe === 'Prime') {
        universeLabel.textContent = 'Prime (Cronenberg)'
    } else if (universe === 'Wasp') {
        universeLabel.textContent = 'Wasp Universe'
    }

    universeBtns.forEach(function(btn) {
        btn.classList.remove('active')
    })

    const activeBtn = document.querySelector('.btn-' + universe)
    if (activeBtn) {
        activeBtn.classList.add('active')
    }

    document.body.classList.remove('u-C-137', 'u-Citadel', 'u-Prime', 'u-Wasp')
    document.body.classList.add('u-' + universe)

    loadUniverseSlides(universe)
}

universeBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
        const universe = btn.classList[1].replace('btn-', '')
        openPortal(function() {
            switchUniverse(universe)
        })
    })
})

let slideIndex = 0
let currentSlides = []

function loadUniverseSlides(universe) {
    const allSlides = document.querySelectorAll('.slide')

    allSlides.forEach(function(slide) {
        slide.style.display = 'none'
        slide.classList.remove('active_slide')
        slide.style.opacity = 0
    })

    currentSlides = []
    allSlides.forEach(function(slide) {
        if (slide.dataset.universe === universe) {
            currentSlides.push(slide)
        }
    })

    slideIndex = 0
    showCurrentSlide()
}

function showCurrentSlide() {
    currentSlides.forEach(function(slide) {
        slide.style.display = 'none'
        slide.classList.remove('active_slide')
        slide.style.opacity = 0
    })

    const slide = currentSlides[slideIndex]
    if (slide) {
        slide.style.display = 'block'
        slide.classList.add('active_slide')
        slide.style.opacity = 1
    }
}

document.getElementById('next').onclick = function() {
    if (slideIndex < currentSlides.length - 1) {
        slideIndex++
    } else {
        slideIndex = 0
    }
    showCurrentSlide()
}

document.getElementById('prev').onclick = function() {
    if (slideIndex > 0) {
        slideIndex--
    } else {
        slideIndex = currentSlides.length - 1
    }
    showCurrentSlide()
}
setInterval(function() {
    if (slideIndex < currentSlides.length - 1) {
        slideIndex++
    } else {
        slideIndex = 0
    }
    showCurrentSlide()
}, 10000)


switchUniverse('C-137')
