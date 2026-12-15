


const btnContainer = document.getElementById('btn-container');

const cardContainer = document.getElementById('card-container');

const wordModal = document.getElementById('word_modal');

const modalContent = document.getElementById('modal-content');

const modalClose = document.getElementById('modal-close');

const modalCloseBottom = document.getElementById('modal-close-bottom');




const escapeHTML = (value) => {

    return String(value ?? '').replace(/[&<>"']/g, (char) => {

        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return entities[char];

    });

};




const showLoading = () => {

    cardContainer.className = 'container mx-auto px-4';

    cardContainer.innerHTML = `

        <div class="flex justify-center items-center py-20">

            <span class="loading loading-spinner loading-lg text-primary"></span>

        </div>

    `;

};




const showEmptyState = (message = 'একটি Lesson Select করুন।') => {

    cardContainer.className = 'container mx-auto px-4';

    cardContainer.innerHTML = `

        <div class="h-56 bg-gray-200 flex justify-center items-center flex-col gap-3 rounded-xl">

            <h4 class="text-sm text-gray-600">
                আপনি এখনো কোন Word পাননি
            </h4>

            <h2 class="text-2xl font-bold text-center">
                ${escapeHTML(message)}
            </h2>

        </div>

    `;

};



const showError = () => {

    cardContainer.className = 'container mx-auto px-4';

    cardContainer.innerHTML = `

        <div class="text-center py-16">

            <h2 class="text-xl font-bold text-red-500">
                Something went wrong!
            </h2>

            <p class="text-gray-500 mt-2">
                Please try again later.
            </p>

        </div>

    `;

};



const loadCategory = async () => {

    const api_url =
        'https://openapi.programming-hero.com/api/levels/all';

    try {

        const response = await fetch(api_url);

        if (!response.ok) {
            throw new Error('Failed to load categories');
        }

        const data = await response.json();

        displayCategory(data.data);

    }

    catch (error) {

        console.log(error.message);

        btnContainer.innerHTML = `
            <p class="text-red-500">
                Failed to load lessons. Please refresh.
            </p>
        `;

    }

};




const displayCategory = (categories) => {

    btnContainer.innerHTML = '';

    categories.forEach((category) => {

        const button = document.createElement('button');

        button.id = `level-btn-${category.level_no}`;

        button.className = `
            btn btn-outline btn-primary
            transition-all duration-300
        `;

        button.innerHTML = `

            <i class="fa fa-book"></i>

            Lesson-${escapeHTML(category.level_no)}

        `;

        button.addEventListener('click', () => {

            loadBtnData(category.level_no);

        });

        btnContainer.appendChild(button);

    });

};



const activeButton = (id) => {

    const allButtons = document.querySelectorAll(
        '#btn-container button'
    );

    allButtons.forEach((button) => {

        button.classList.remove('active');

    });

    const selectedButton = document.getElementById(
        `level-btn-${id}`
    );

    if (selectedButton) {

        selectedButton.classList.add('active');

    }

};



const loadBtnData = async (id) => {

    const api_url =
        `https://openapi.programming-hero.com/api/level/${id}`;

    activeButton(id);

    showLoading();

    try {

        const response = await fetch(api_url);

        if (!response.ok) {
            throw new Error('Failed to load words');
        }

        const data = await response.json();

        const allData = data.data;

        if (!Array.isArray(allData) || allData.length === 0) {

            showEmptyState('এই Lesson এ কোন Word পাওয়া যায়নি।');

            return;

        }

        loadDisplayData(allData);

    }

    catch (error) {

        console.log(error.message);

        showError();

    }

};




const loadDisplayData = (data) => {

    cardContainer.className = `

        container mx-auto px-4

        grid grid-cols-1
        sm:grid-cols-2
        md:grid-cols-3
        lg:grid-cols-4

        gap-4

    `;

    cardContainer.innerHTML = '';

    data.forEach((element) => {

        const div = document.createElement('div');

        div.innerHTML = `

            <div class="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition duration-300 h-full">

                <div class="flex justify-between items-center mb-3">

                    <span class="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">

                        Level ${escapeHTML(element.level)}

                    </span>

                    <span class="text-xs text-gray-400">

                        #${escapeHTML(element.id)}

                    </span>

                </div>


                <h2 class="text-2xl font-bold text-gray-800 text-center">

                    ${escapeHTML(element.word)}

                </h2>


                <div class="border-t border-gray-100 my-3"></div>


                <div class="flex justify-between items-center gap-3">

                    <div class="flex-1">

                        <p class="text-xs text-gray-400 mb-1">
                            Meaning
                        </p>

                        <p class="text-base font-semibold text-gray-700">

                            ${escapeHTML(element.meaning || 'No meaning available')}

                        </p>

                    </div>


                    <div class="flex-1">

                        <p class="text-xs text-gray-400 mb-1">
                            Pronunciation
                        </p>

                        <p class="text-base font-semibold text-indigo-600">

                            ${escapeHTML(element.pronunciation || 'Not available')}

                        </p>

                    </div>

                </div>


                <div class="flex justify-between items-center mt-5">

                    <button
                        data-action="details"
                        data-id="${escapeHTML(element.id)}"
                        class="btn btn-sm btn-primary">

                        <i class="fa fa-info-circle"></i>

                        Details

                    </button>


                    <button
                        data-action="speak"
                        data-word="${escapeHTML(element.word)}"
                        class="btn btn-sm btn-ghost"
                        aria-label="Pronounce word">

                        <i class="fa fa-volume-up"></i>

                    </button>

                </div>

            </div>

        `;

        cardContainer.appendChild(div);

    });

};




const loadWordDetails = async (id) => {

    // Show Modal
    wordModal.showModal();

    // Show Loading
    modalContent.innerHTML = `

        <div class="flex justify-center items-center py-12">

            <span class="loading loading-spinner loading-lg text-primary"></span>

        </div>

        <p class="text-center text-gray-500">
            Loading Word Details...
        </p>

    `;

    const url =
        `https://openapi.programming-hero.com/api/word/${encodeURIComponent(id)}`;

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to load word details');
        }

        const data = await response.json();

        const wordData = data.data;

        if (!wordData) {
            throw new Error('Word details not found');
        }

        displayWordDetails(wordData);

    }

    catch (error) {

        console.log(error.message);

        modalContent.innerHTML = `

            <div class="text-center py-10">

                <h2 class="text-xl font-bold text-red-500">
                    Something went wrong!
                </h2>

                <p class="text-gray-500 mt-2">
                    Please try again later.
                </p>

            </div>

        `;

    }

};



const displayWordDetails = (wordData) => {

    const synonyms = Array.isArray(wordData.synonyms)
        ? wordData.synonyms
        : [];

    modalContent.innerHTML = `

        <h2 class="text-3xl font-bold text-gray-800 mb-4">

            ${escapeHTML(wordData.word)}

            <i class="fa fa-volume-up text-indigo-600 text-xl cursor-pointer"
                id="modal-speak"
                role="button"
                aria-label="Pronounce word">
            </i>

        </h2>


        <div class="mb-4">

            <h3 class="font-bold text-lg mb-1">
                Meaning
            </h3>

            <p class="text-gray-600">

                ${escapeHTML(wordData.meaning || 'No meaning available')}

            </p>

        </div>


        <div class="mb-4">

            <h3 class="font-bold text-lg mb-1">
                Pronunciation
            </h3>

            <p class="text-indigo-600 font-semibold">

                ${escapeHTML(wordData.pronunciation || 'Not available')}

            </p>

        </div>


        <div class="mb-4">

            <h3 class="font-bold text-lg mb-1">
                Example
            </h3>

            <p class="text-gray-600">

                ${escapeHTML(wordData.sentence || 'No example available')}

            </p>

        </div>


        <div class="mb-2">

            <h3 class="font-bold text-lg mb-2">
                Synonyms
            </h3>

            <div class="flex flex-wrap gap-2">

                ${synonyms.length > 0

            ? synonyms.map((item) => `

                        <span class="badge badge-lg badge-outline p-4">

                            ${escapeHTML(item)}

                        </span>

                    `).join('')

            : '<p class="text-gray-500">No synonyms available</p>'
        }

            </div>

        </div>

    `;


    const modalSpeak = document.getElementById('modal-speak');

    modalSpeak.addEventListener('click', () => {

        speakWord(wordData.word);

    });

};



const speakWord = (word) => {

    if (!('speechSynthesis' in window)) {

        alert('Speech synthesis is not supported in this browser.');

        return;

    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(word);

    utterance.lang = 'en-US';

    window.speechSynthesis.speak(utterance);

};




cardContainer.addEventListener('click', (event) => {

    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const action = button.dataset.action;

    if (action === 'details') {

        loadWordDetails(button.dataset.id);

    }

    else if (action === 'speak') {

        speakWord(button.dataset.word);

    }

});




modalClose.addEventListener('click', () => {

    wordModal.close();

});

modalCloseBottom.addEventListener('click', () => {

    wordModal.close();

});



wordModal.addEventListener('click', (event) => {

    if (event.target === wordModal) {

        wordModal.close();

    }

});

const loadDatabySearch = async () => {
    const api_url = 'https://openapi.programming-hero.com/api/words/all';
    

    try {
        const searchInput = document.getElementById('search');
        const inputValue = searchInput.value.trim().toLowerCase();

        // api request
        const response = await fetch(api_url);

        // http error check
        if (!response.ok) {
            throw new Error(`HTTP ERROR: ${response.status}`);
        }

        // convert to js data
        const data = await response.json();
        const allData = data.data || [];

        // filter (case-insensitive, safe against missing words)
        const filteredData = allData.filter(item =>
            item.word && item.word.toLowerCase().includes(inputValue)
        );

        if (filteredData.length === 0) {
            console.log('No words found');
            return [];
        }

        loadDisplayData(filteredData);
        searchInput.value = '';

        return filteredData;
    } catch (error) {
        console.log(error.message);
        return [];
    }


};


// Load Lesson Buttons
loadCategory();

// Show Initial Empty State
showEmptyState();
