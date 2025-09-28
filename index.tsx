/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from '@google/genai';

// Bible data: A mapping of book names to an array where each element is the number of verses in that chapter.
// The index of the array + 1 corresponds to the chapter number.
const BIBLE_DATA: Record<string, number[]> = {
  'Génesis': [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26],
  'Éxodo': [22, 25, 22, 31, 23, 30, 25, 32, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 36, 31, 33, 18, 40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 38],
  'Levítico': [17, 16, 17, 35, 19, 30, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23, 55, 46, 34],
  'Números': [54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 35, 16, 33, 45, 41, 50, 13, 32, 22, 29, 35, 41, 30, 25, 18, 65, 23, 31, 40, 16, 54, 42, 56, 29, 34, 13],
  'Deuteronomio': [46, 37, 29, 49, 33, 25, 26, 20, 29, 22, 32, 32, 18, 29, 23, 22, 20, 22, 21, 20, 23, 30, 25, 22, 19, 19, 26, 68, 29, 20, 30, 52, 29, 12],
  'Josué': [18, 24, 17, 24, 15, 27, 26, 35, 27, 43, 23, 24, 33, 15, 63, 10, 18, 28, 51, 9, 45, 34, 16, 33],
  'Jueces': [36, 23, 31, 24, 31, 40, 25, 35, 57, 18, 40, 15, 25, 20, 20, 31, 13, 31, 30, 48, 25],
  'Rut': [22, 23, 18, 22],
  '1 Samuel': [28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 42, 15, 23, 29, 22, 44, 25, 12, 25, 11, 31, 13],
  '2 Samuel': [27, 32, 39, 12, 25, 23, 29, 18, 13, 19, 27, 31, 39, 33, 37, 23, 29, 33, 43, 26, 22, 51, 39, 25],
  '1 Reyes': [53, 46, 28, 34, 18, 38, 51, 66, 28, 29, 43, 33, 34, 31, 20, 34, 24, 46, 21, 43, 29, 53],
  '2 Reyes': [18, 25, 27, 44, 27, 33, 20, 29, 37, 36, 21, 21, 25, 29, 38, 20, 41, 37, 37, 21, 26, 20, 37, 20, 30],
  '1 Crónicas': [54, 55, 24, 43, 26, 81, 40, 40, 44, 14, 47, 40, 14, 17, 29, 43, 27, 17, 19, 8, 30, 18, 32, 31, 31, 32, 34, 21, 30],
  '2 Crónicas': [17, 18, 17, 22, 14, 42, 22, 18, 31, 19, 23, 16, 22, 15, 19, 14, 19, 34, 11, 37, 20, 12, 21, 27, 28, 23, 9, 27, 36, 27, 21, 33, 25, 33, 27, 23],
  'Esdras': [11, 70, 13, 24, 17, 22, 28, 36, 15, 44],
  'Nehemías': [11, 20, 32, 23, 19, 19, 73, 18, 38, 39, 36, 47, 31],
  'Ester': [22, 23, 15, 17, 14, 14, 10, 17, 32, 3],
  'Job': [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 24, 40, 22, 33, 37, 16, 33, 24, 41, 30, 32, 34, 17],
  'Salmos': [6, 12, 8, 8, 12, 10, 17, 9, 20, 18, 7, 8, 6, 7, 5, 11, 15, 50, 14, 9, 13, 31, 6, 10, 22, 12, 14, 9, 11, 12, 24, 11, 22, 22, 28, 12, 40, 22, 13, 17, 13, 11, 5, 26, 17, 11, 9, 14, 20, 23, 19, 9, 6, 7, 23, 13, 11, 11, 17, 12, 8, 12, 11, 10, 13, 20, 7, 35, 36, 5, 8, 12, 18, 6, 8, 19, 7, 10, 8, 8, 13, 9, 5, 28, 20, 48, 20, 13, 10, 12, 20, 23, 10, 12, 12, 17, 18, 11, 72, 13, 10, 13, 20, 11, 31, 8, 11, 20, 14, 9, 16, 24, 15, 8, 14, 13, 9, 176, 7, 8, 9, 4, 8, 6, 6, 5, 6, 8, 8, 3, 18, 3, 3, 2, 8, 7, 7, 4, 21, 6],
  'Proverbios': [33, 22, 35, 27, 23, 35, 27, 36, 18, 32, 31, 28, 25, 35, 33, 33, 28, 24, 29, 30, 31, 29, 35, 34, 28, 28, 27, 28, 27, 33, 31],
  'Eclesiastés': [18, 26, 22, 16, 20, 12, 29, 17, 18, 20, 10, 14],
  'Cantares': [17, 17, 11, 16, 16, 13, 13, 14],
  'Isaías': [31, 22, 26, 6, 30, 13, 25, 22, 21, 34, 16, 6, 22, 32, 9, 14, 14, 7, 25, 6, 17, 25, 18, 23, 12, 21, 13, 29, 24, 33, 9, 20, 24, 17, 10, 22, 38, 22, 8, 31, 29, 25, 28, 28, 25, 13, 15, 22, 26, 11, 23, 15, 12, 17, 13, 21, 12, 11, 21, 14, 21, 22, 11, 12, 19, 25, 24],
  'Jeremías': [19, 37, 25, 31, 31, 30, 34, 22, 26, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10, 38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 21, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47, 39, 46, 64, 34],
  'Lamentaciones': [22, 22, 66, 22, 22],
  'Ezequiel': [28, 10, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 17, 24, 32, 14, 49, 32, 31, 49, 27, 17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 35, 38],
  'Daniel': [21, 49, 30, 37, 31, 28, 28, 27, 27, 21, 45, 13],
  'Oseas': [11, 23, 5, 19, 15, 11, 16, 14, 17, 15, 12, 14, 16, 9],
  'Joel': [20, 32, 21],
  'Amós': [15, 16, 15, 13, 27, 14, 17, 14, 15],
  'Abdías': [21],
  'Jonás': [17, 10, 10, 11],
  'Miqueas': [16, 13, 12, 13, 15, 16, 20],
  'Nahúm': [15, 13, 19],
  'Habacuc': [17, 20, 19],
  'Sofonías': [18, 15, 20],
  'Hageo': [15, 23],
  'Zacarías': [21, 13, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21],
  'Malaquías': [14, 17, 18, 6],
  'Mateo': [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20],
  'Marcos': [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20],
  'Lucas': [80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53],
  'Juan': [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25],
  'Hechos': [26, 47, 26, 37, 42, 15, 60, 40, 43, 48, 30, 25, 52, 28, 41, 40, 34, 28, 41, 38, 40, 30, 35, 27, 27, 32, 44, 31],
  'Romanos': [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 23, 33, 27],
  '1 Corintios': [31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24],
  '2 Corintios': [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 14],
  'Gálatas': [24, 21, 29, 31, 26, 18],
  'Efesios': [23, 22, 21, 32, 33, 24],
  'Filipenses': [30, 30, 21, 23],
  'Colosenses': [29, 23, 25, 18],
  '1 Tesalonicenses': [10, 20, 13, 18, 28],
  '2 Tesalonicenses': [12, 17, 18],
  '1 Timoteo': [20, 16, 16, 16, 25, 21],
  '2 Timoteo': [18, 26, 17, 22],
  'Tito': [16, 15, 15],
  'Filemón': [25],
  'Hebreos': [14, 18, 19, 16, 14, 20, 28, 13, 28, 39, 40, 29, 25],
  'Santiago': [27, 26, 18, 17, 20],
  '1 Pedro': [25, 25, 22, 19, 14],
  '2 Pedro': [21, 22, 18],
  '1 Juan': [10, 29, 24, 21, 21],
  '2 Juan': [13],
  '3 Juan': [14],
  'Judas': [25],
  'Apocalipsis': [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 17, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21]
};

// Main application logic
document.addEventListener('DOMContentLoaded', () => {
  const bookSelect = document.getElementById('book-select') as HTMLSelectElement;
  const chapterSelect = document.getElementById('chapter-select') as HTMLSelectElement;
  const verseSelect = document.getElementById('verse-select') as HTMLSelectElement;
  const fetchButton = document.getElementById('fetch-button') as HTMLButtonElement;
  const analysisChain = document.getElementById('analysis-chain') as HTMLDivElement;
  const themeToggle = document.getElementById('theme-toggle') as HTMLInputElement;

  const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
  
  // --- Theme Switcher Logic ---
  function setTheme(theme: 'light' | 'dark') {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    themeToggle.checked = theme === 'dark';
  }

  themeToggle.addEventListener('change', () => {
    setTheme(themeToggle.checked ? 'dark' : 'light');
  });

  function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme(systemPrefersDark ? 'dark' : 'light');
    }
  }
  // --- End Theme Switcher Logic ---

  function populateSelect(selectElement: HTMLSelectElement, count: number, label: string) {
    selectElement.innerHTML = `<option value="">Selecciona ${label}</option>`;
    for (let i = 1; i <= count; i++) {
        const option = document.createElement('option');
        option.value = String(i);
        option.textContent = String(i);
        selectElement.appendChild(option);
    }
  }

  function setReference(book: string, chapter: string, verse: string) {
    // Set book and trigger population of chapters
    if (bookSelect.value !== book) {
      bookSelect.value = book;
    }
    const chaptersCount = BIBLE_DATA[book]?.length || 0;
    populateSelect(chapterSelect, chaptersCount, 'un capítulo');
    chapterSelect.disabled = chaptersCount === 0;
    
    // Set chapter and trigger population of verses
    if (chapterSelect.value !== chapter) {
      chapterSelect.value = chapter;
    }
    const chapterIndex = parseInt(chapter, 10) - 1;
    const versesCount = BIBLE_DATA[book]?.[chapterIndex] || 0;
    populateSelect(verseSelect, versesCount, 'un versículo');
    verseSelect.disabled = versesCount === 0;

    // Set verse
    if (verseSelect.value !== verse) {
      verseSelect.value = verse;
    }

    // Update button state
    fetchButton.disabled = !(book && chapter && verse);
  }

  async function fetchAndAppendVerse(book: string, chapter: string, verse: string, triggeringBlock: HTMLElement | null = null) {
    if (!book || !chapter || !verse) {
      return;
    }
    
    setReference(book, chapter, verse);
    
    const analysisBlock = document.createElement('div');
    analysisBlock.className = 'analysis-block';
    analysisBlock.innerHTML = `<div class="loader"></div>`;
    
    if (triggeringBlock) {
      triggeringBlock.after(analysisBlock);
    } else {
      analysisChain.prepend(analysisBlock);
    }
    analysisBlock.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      const prompt = `Analiza el versículo ${book} ${chapter}:${verse} de la Biblia Reina Valera 1960. Proporciona el texto del versículo, un análisis teológico en lenguaje sencillo, una lista de pasajes relacionados y un contexto histórico-cultural que incluya: autor y fecha del libro, audiencia original, ubicación geográfica relevante, costumbres y tradiciones judías o greco-romanas importantes para entender el pasaje, y una breve línea de tiempo de eventos clave relacionados con el libro.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verseText: { type: Type.STRING, description: "El texto completo del versículo bíblico solicitado." },
              analysis: { type: Type.STRING, description: "Un análisis teológico del versículo, explicado en términos sencillos y coloquiales." },
              relatedVerses: {
                type: Type.ARRAY,
                description: "Una lista de versículos bíblicos relacionados.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    book: { type: Type.STRING },
                    chapter: { type: Type.INTEGER },
                    verse: { type: Type.INTEGER }
                  },
                  required: ["book", "chapter", "verse"]
                }
              },
              historicalContext: {
                type: Type.OBJECT,
                description: "El contexto histórico y cultural del pasaje.",
                properties: {
                  author: { type: Type.STRING, description: "El autor del libro." },
                  date: { type: Type.STRING, description: "La fecha aproximada en que se escribió el libro." },
                  audience: { type: Type.STRING, description: "La audiencia original a la que se dirigió el libro." },
                  location: { type: Type.STRING, description: "Descripción de la ubicación geográfica relevante." },
                  customs: { type: Type.STRING, description: "Costumbres y tradiciones judías o greco-romanas relevantes." },
                  timeline: {
                    type: Type.ARRAY,
                    description: "Una línea de tiempo de eventos clave relacionados.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        time: { type: Type.STRING },
                        event: { type: Type.STRING }
                      },
                      required: ["time", "event"]
                    }
                  }
                },
                required: ["author", "date", "audience", "location", "customs", "timeline"]
              }
            },
            required: ["verseText", "analysis", "relatedVerses", "historicalContext"]
          },
        },
      });

      const result = JSON.parse(response.text);
      const { verseText, analysis, relatedVerses, historicalContext } = result;
      
      analysisBlock.innerHTML = `
        <h3>${book} ${chapter}:${verse}</h3>
        <blockquote></blockquote>
        <h2>Análisis del Versículo</h2>
        <p></p>
        <h2>Pasajes Relacionados</h2>
        <ul></ul>
        <h2>Contexto Histórico-Cultural</h2>
        <div class="historical-context">
          <h3>Autor, Fecha y Audiencia</h3>
          <p><strong>Autor:</strong> ${historicalContext.author}</p>
          <p><strong>Fecha:</strong> ${historicalContext.date}</p>
          <p><strong>Audiencia:</strong> ${historicalContext.audience}</p>
          <h3>Ubicación Geográfica</h3>
          <p>${historicalContext.location}</p>
          <h3>Costumbres y Tradiciones</h3>
          <p>${historicalContext.customs}</p>
          <h3>Línea de Tiempo Clave</h3>
          <ul class="timeline"></ul>
        </div>
      `;

      analysisBlock.querySelector('blockquote')!.textContent = verseText;
      analysisBlock.querySelector('p')!.textContent = analysis;
      const relatedList = analysisBlock.querySelector('ul')!;
      
      if (relatedVerses && relatedVerses.length > 0) {
        relatedVerses.forEach((item: { book: string; chapter: number; verse: number }) => {
          const li = document.createElement('li');
          const button = document.createElement('button');
          button.textContent = `${item.book} ${item.chapter}:${item.verse}`;
          button.addEventListener('click', () => {
            fetchAndAppendVerse(item.book, String(item.chapter), String(item.verse), analysisBlock);
          });
          li.appendChild(button);
          relatedList.appendChild(li);
        });
      } else {
        const li = document.createElement('li');
        li.textContent = 'No se encontraron pasajes relacionados.';
        relatedList.appendChild(li);
      }

      const timelineList = analysisBlock.querySelector('.timeline') as HTMLUListElement;
      if (historicalContext.timeline && historicalContext.timeline.length > 0) {
        historicalContext.timeline.forEach((item: { time: string; event: string }) => {
          const li = document.createElement('li');
          li.innerHTML = `<strong>${item.time}:</strong> ${item.event}`;
          timelineList.appendChild(li);
        });
      } else {
        const li = document.createElement('li');
        li.textContent = 'No se encontró información para la línea de tiempo.';
        timelineList.appendChild(li);
      }

    } catch (error) {
      console.error('Error fetching verse analysis:', error);
      analysisBlock.innerHTML = `
        <h3>Error</h3>
        <blockquote>No se pudo cargar el análisis para ${book} ${chapter}:${verse}.</blockquote>
        <p>Por favor, inténtelo de nuevo.</p>
      `;
    }
  }

  // Event Listeners for dropdowns
  bookSelect.addEventListener('change', () => {
    const selectedBook = bookSelect.value;
    
    // Reset chapter and verse selects
    chapterSelect.innerHTML = '<option value="">Selecciona un capítulo</option>';
    verseSelect.innerHTML = '<option value="">Selecciona un versículo</option>';
    chapterSelect.disabled = true;
    verseSelect.disabled = true;
    fetchButton.disabled = true;

    if (selectedBook && BIBLE_DATA[selectedBook]) {
      const chaptersCount = BIBLE_DATA[selectedBook].length;
      populateSelect(chapterSelect, chaptersCount, 'un capítulo');
      chapterSelect.disabled = false;
    }
  });

  chapterSelect.addEventListener('change', () => {
    const selectedBook = bookSelect.value;
    const selectedChapter = parseInt(chapterSelect.value, 10);

    // Reset verse select
    verseSelect.innerHTML = '<option value="">Selecciona un versículo</option>';
    verseSelect.disabled = true;
    fetchButton.disabled = true;
    
    if (selectedBook && selectedChapter && BIBLE_DATA[selectedBook][selectedChapter - 1]) {
      const versesCount = BIBLE_DATA[selectedBook][selectedChapter - 1];
      populateSelect(verseSelect, versesCount, 'un versículo');
      verseSelect.disabled = false;
    }
  });

  verseSelect.addEventListener('change', () => {
    fetchButton.disabled = !verseSelect.value;
  });

  fetchButton.addEventListener('click', () => {
    const book = bookSelect.value;
    const chapter = chapterSelect.value;
    const verse = verseSelect.value;
    if (book && chapter && verse) {
      analysisChain.innerHTML = '';
      fetchAndAppendVerse(book, chapter, verse);
    }
  });

  // Initialize
  function init() {
    initializeTheme();
    bookSelect.innerHTML = '<option value="">Selecciona un libro</option>';
    Object.keys(BIBLE_DATA).forEach(book => {
      const option = document.createElement('option');
      option.value = book;
      option.textContent = book;
      bookSelect.appendChild(option);
    });
  }

  init();
});