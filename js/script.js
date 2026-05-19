// Configuration
const CONFIG = {
    TOTAL_PLACES: 84,
    GOOGLE_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzpi_zXinhXBkJxMnSTm-9-dmKcxd5nHWvSIx01XU33yKMOL0XP93JfRbkHbefZXrZp/exec'
};

let appState = {
    placesRestantes: CONFIG.TOTAL_PLACES,
    isSubmitting: false
};

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollAnimations();
    initFormValidation();
    initCheckboxValidation();
    initTypeInscription();
    updatePlacesCounter();
});

// ============================================
// AFFICHAGE CONDITIONNEL DES CHAMPS
// ============================================
function initTypeInscription() {
    const selectType = document.getElementById('type-inscription');
    const champsIndividuel = document.getElementById('champs-individuel');
    const champsEquipe = document.getElementById('champs-equipe');
    
    if (!selectType) return;
    
    selectType.addEventListener('change', () => {
        const type = selectType.value;
        
        champsIndividuel.style.display = 'none';
        champsEquipe.style.display = 'none';
        
        const allRequired = document.querySelectorAll('#champs-individuel [required], #champs-equipe [required]');
        allRequired.forEach(el => el.required = false);
        
        if (type === 'individuel') {
            champsIndividuel.style.display = 'block';
            document.getElementById('nom').required = true;
            document.getElementById('email').required = true;
            document.getElementById('telephone').required = true;
        } else if (type === 'equipe') {
            champsEquipe.style.display = 'block';
            document.getElementById('nom-equipe').required = true;
            document.getElementById('capitaine').required = true;
            document.getElementById('email-equipe').required = true;
            document.getElementById('telephone-equipe').required = true;
        }
    });
}

// ============================================
// COMPTEUR DE PLACES
// ============================================
async function updatePlacesCounter() {
    try {
        const response = await fetch(CONFIG.GOOGLE_SCRIPT_URL + '?action=getCount');
        const data = await response.json();
        
        if (data && data.count !== undefined) {
            const realCount = parseInt(data.count);
            appState.placesRestantes = CONFIG.TOTAL_PLACES - realCount;
            localStorage.setItem('inscription-count', realCount);
        }
    } catch (error) {
        console.log('Utilisation du compteur local');
        const localCount = getLocalInscriptionCount();
        appState.placesRestantes = CONFIG.TOTAL_PLACES - localCount;
    }
    updatePlacesDisplay();
}

function getLocalInscriptionCount() {
    const count = localStorage.getItem('inscription-count');
    return count ? parseInt(count) : 0;
}

function incrementLocalCount(typeInscription, formData) {
    let joueursAjoutes = 1;
    
    if (typeInscription === 'equipe') {
        joueursAjoutes = 1; // Capitaine
        const champsJoueurs = ['joueur2', 'joueur3', 'joueur4', 'joueur5', 'joueur6', 'joueur7'];
        champsJoueurs.forEach(champ => {
            if (formData[champ] && formData[champ].trim() !== '') {
                joueursAjoutes++;
            }
        });
    }
    
    const current = getLocalInscriptionCount();
    const newCount = current + joueursAjoutes;
    localStorage.setItem('inscription-count', newCount);
    appState.placesRestantes = Math.max(0, CONFIG.TOTAL_PLACES - newCount);
    updatePlacesDisplay();
}

function updatePlacesDisplay() {
    const counter = document.getElementById('places-counter');
    const progressFill = document.getElementById('progress-fill');
    const placesRestantes = Math.max(0, appState.placesRestantes);
    
    if (counter) {
        counter.textContent = placesRestantes;
        counter.style.transform = 'scale(1.1)';
        setTimeout(() => { counter.style.transform = 'scale(1)'; }, 200);
    }
    
    if (progressFill) {
        const percentage = (placesRestantes / CONFIG.TOTAL_PLACES) * 100;
        progressFill.style.width = `${percentage}%`;
        
        if (percentage < 20) {
            progressFill.style.background = 'linear-gradient(90deg, #e74c3c, #c0392b)';
        } else if (percentage < 50) {
            progressFill.style.background = 'linear-gradient(90deg, #f39c12, #e67e22)';
        } else {
            progressFill.style.background = 'linear-gradient(90deg, #2ecc71, #27ae60)';
        }
    }
    
    const submitBtn = document.getElementById('submit-btn');
    if (placesRestantes <= 0 && submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector('.button-text').textContent = 'Complet - Inscriptions fermées';
        submitBtn.style.background = '#999';
        submitBtn.style.cursor = 'not-allowed';
    }
}

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        navbar.style.boxShadow = window.scrollY > 50 
            ? '0 5px 20px rgba(0,0,0,0.1)' 
            : '0 2px 10px rgba(0,0,0,0.1)';
    });
}

// ============================================
// ANIMATIONS
// ============================================
function initScrollAnimations() {
    const fadeElements = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    fadeElements.forEach(element => observer.observe(element));
}

// ============================================
// VALIDATION CHECKBOX
// ============================================
function initCheckboxValidation() {
    const checkbox = document.getElementById('agreement');
    const label = checkbox.closest('.checkbox-container');
    const errorElement = document.getElementById('agreement-error');
    
    checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
            if (label) {
                label.style.border = 'none';
                label.style.padding = '0';
                label.style.backgroundColor = 'transparent';
            }
            if (errorElement) {
                errorElement.textContent = '';
                errorElement.style.display = 'none';
            }
        }
    });
}

// ============================================
// VALIDATION FORMULAIRE
// ============================================
function initFormValidation() {
    const form = document.getElementById('inscription-form');
    const inputs = form.querySelectorAll('input, select, textarea');

    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) validateField(input);
        });
    });

    form.addEventListener('submit', handleFormSubmit);
}

function validateField(field) {
    const errorElement = document.getElementById(`${field.id}-error`);
    let isValid = true;
    let errorMessage = '';

    if (field.id === 'nom' || field.id === 'capitaine') {
        if (!field.value.trim()) {
            isValid = false;
            errorMessage = 'Ce champ est requis';
        } else if (field.value.trim().length < 2) {
            isValid = false;
            errorMessage = 'Minimum 2 caractères';
        }
    }

    if (field.id === 'email' || field.id === 'email-equipe') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!field.value.trim()) {
            isValid = false;
            errorMessage = 'L\'email est requis';
        } else if (!emailRegex.test(field.value)) {
            isValid = false;
            errorMessage = 'Format d\'email invalide';
        }
    }

    if (field.id === 'telephone' || field.id === 'telephone-equipe') {
        if (!field.value.trim()) {
            isValid = false;
            errorMessage = 'Le téléphone est requis';
        } else if (field.value.replace(/[\s.-]/g, '').length < 10) {
            isValid = false;
            errorMessage = 'Numéro invalide (10 chiffres)';
        }
    }

    if (field.id === 'nom-equipe') {
        if (!field.value.trim()) {
            isValid = false;
            errorMessage = 'Le nom d\'équipe est requis';
        }
    }

    if (field.id === 'agreement') {
        if (!field.checked) {
            isValid = false;
            errorMessage = 'Vous devez accepter les conditions';
        }
    }

    if (!isValid && (field.value || field.type === 'checkbox')) {
        field.classList.add('error');
        if (errorElement) {
            errorElement.textContent = errorMessage;
            errorElement.style.display = 'block';
        }
    } else {
        field.classList.remove('error');
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }

    return isValid;
}

// ============================================
// SOUMISSION DU FORMULAIRE
// ============================================
async function handleFormSubmit(event) {
    event.preventDefault();
    
    if (appState.isSubmitting) return;
    
    const form = event.target;
    const submitBtn = document.getElementById('submit-btn');
    const feedback = document.getElementById('form-feedback');
    const agreement = document.getElementById('agreement');
    const label = agreement.closest('.checkbox-container');
    const errorElement = document.getElementById('agreement-error');
    const typeInscription = form['type-inscription'].value;
    
    if (!agreement.checked) {
        if (label) {
            label.style.border = '2px solid #e74c3c';
            label.style.borderRadius = '8px';
            label.style.padding = '8px';
            label.style.backgroundColor = '#fff5f5';
        }
        if (errorElement) {
            errorElement.textContent = 'Vous devez cocher cette case pour vous inscrire';
            errorElement.style.display = 'block';
        }
        showFeedback('Veuillez accepter les conditions', 'error');
        label.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    
    if (label) {
        label.style.border = 'none';
        label.style.padding = '0';
        label.style.backgroundColor = 'transparent';
    }
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
    
    if (!typeInscription) {
        showFeedback('Veuillez choisir un type d\'inscription', 'error');
        return;
    }
    
    const visibleFields = (typeInscription === 'individuel') 
        ? document.querySelectorAll('#champs-individuel [required]')
        : document.querySelectorAll('#champs-equipe [required]');
    
    let isFormValid = true;
    visibleFields.forEach(field => {
        if (!validateField(field)) isFormValid = false;
    });

    if (!isFormValid) {
        showFeedback('Veuillez corriger les erreurs dans le formulaire', 'error');
        return;
    }
    
    if (appState.placesRestantes <= 0) {
        showFeedback('Desole, il n\'y a plus de places disponibles', 'error');
        return;
    }

    appState.isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.querySelector('.button-text').style.display = 'none';
    submitBtn.querySelector('.button-loader').style.display = 'inline-flex';
    feedback.style.display = 'none';

    let formData = {};
    
    if (typeInscription === 'individuel') {
        formData = {
            type: 'individuel',
            nom: form.nom.value.trim(),
            email: form.email.value.trim(),
            telephone: form.telephone.value.trim(),
            age: form.age.value || '',
            poste: form.poste.value || '',
            niveau: form.niveau.value || '',
            message: form.message.value.trim() || ''
        };
    } else if (typeInscription === 'equipe') {
        formData = {
            type: 'equipe',
            nomEquipe: form['nom-equipe'].value.trim(),
            capitaine: form.capitaine.value.trim(),
            email: form['email-equipe'].value.trim(),
            telephone: form['telephone-equipe'].value.trim(),
            joueur2: form.joueur2.value.trim() || '',
            joueur3: form.joueur3.value.trim() || '',
            joueur4: form.joueur4.value.trim() || '',
            joueur5: form.joueur5.value.trim() || '',
            joueur6: form.joueur6.value.trim() || '',
            joueur7: form.joueur7.value.trim() || '',
            message: form.message.value.trim() || ''
        };
    }

    try {
        await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        incrementLocalCount(typeInscription, formData);
        showSuccessMessage();
        
    } catch (error) {
        console.error('Erreur:', error);
        showFeedback('Une erreur est survenue. Reessayez.', 'error');
        appState.isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.querySelector('.button-text').style.display = 'block';
        submitBtn.querySelector('.button-loader').style.display = 'none';
    }
}

// ============================================
// MESSAGES
// ============================================
function showFeedback(message, type) {
    const feedback = document.getElementById('form-feedback');
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
    feedback.style.display = 'block';
    feedback.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => { feedback.style.display = 'none'; }, 5000);
}

function showSuccessMessage() {
    document.getElementById('inscription-form').style.display = 'none';
    document.getElementById('success-message').style.display = 'block';
    document.getElementById('success-message').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}