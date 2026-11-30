/*! soalan-english.js - set soalan tambahan myEnglish (Set 2 & Set 3 bagi setiap level).
 *  Set 1 kekal dalam myenglish.html. Format: { q, a:[pilihan], c: indeks jawapan, r: penjelasan }
 */
window.SET_EN = {
  primary: {
    level1: [
      [
        { q: "What colour is the sky on a sunny day?", a: ["Blue", "Green", "Black"], c: 0, r: "On a clear sunny day, the sky is blue." },
        { q: "Choose the correct spelling:", a: ["Skool", "School", "Scool"], c: 1, r: "The correct spelling is S-C-H-O-O-L." },
        { q: "You ___ my friend.", a: ["am", "is", "are"], c: 2, r: "Use 'are' with the pronoun 'you'." },
        { q: "A dog says ___.", a: ["Woof", "Quack", "Moo"], c: 0, r: "Dogs say 'woof'. Ducks say 'quack'." },
        { q: "Three, four, ___, six.", a: ["Seven", "Two", "Five"], c: 2, r: "The sequence is 3, 4, 5, 6." },
        { q: "We see with our ___.", a: ["ears", "eyes", "hands"], c: 1, r: "Eyes are for seeing. Ears are for hearing." },
        { q: "Which is an animal?", a: ["Rabbit", "Table", "Book"], c: 0, r: "A rabbit is an animal. A table and a book are things." },
        { q: "Capital letter of 'd' is ___.", a: ["B", "D", "P"], c: 1, r: "'D' is the uppercase of 'd'." },
        { q: "Good ___! (In the morning)", a: ["night", "morning", "evening"], c: 1, r: "We say 'Good morning' in the morning." },
        { q: "The ice cream is ___.", a: ["hot", "cold", "loud"], c: 1, r: "Ice cream is cold." }
      ],
      [
        { q: "What colour is grass?", a: ["Green", "Purple", "White"], c: 0, r: "Grass is green." },
        { q: "Choose the correct spelling:", a: ["Haus", "Hous", "House"], c: 2, r: "The correct spelling is H-O-U-S-E." },
        { q: "He ___ my brother.", a: ["is", "am", "are"], c: 0, r: "Use 'is' with 'he', 'she' and 'it'." },
        { q: "A duck says ___.", a: ["Meow", "Quack", "Woof"], c: 1, r: "Ducks say 'quack'." },
        { q: "How many legs does a cat have?", a: ["Two", "Six", "Four"], c: 2, r: "A cat has four legs." },
        { q: "We hear with our ___.", a: ["ears", "nose", "feet"], c: 0, r: "Ears are for hearing." },
        { q: "Which one can we eat?", a: ["Shoe", "Bread", "Chair"], c: 1, r: "Bread is food. A shoe and a chair are things." },
        { q: "Small letter of 'G' is ___.", a: ["q", "j", "g"], c: 2, r: "'g' is the lowercase of 'G'." },
        { q: "Thank you. You are ___.", a: ["welcome", "sorry", "hello"], c: 0, r: "We reply 'You are welcome' when someone says thank you." },
        { q: "The mouse is ___.", a: ["big", "small", "tall"], c: 1, r: "A mouse is a small animal." }
      ]
    ],
    level2: [
      [
        { q: "A ___ can fly.", a: ["Bird", "Cow", "Fish"], c: 0, r: "Birds have wings, so they can fly." },
        { q: "We ___ happy today.", a: ["is", "are", "am"], c: 1, r: "Plural subject 'We' takes 'are'." },
        { q: "Opposite of 'Big' is ___.", a: ["Small", "Long", "Fat"], c: 0, r: "Small is the antonym of big." },
        { q: "We wear a ___ on our head.", a: ["sock", "hat", "belt"], c: 1, r: "A hat is worn on the head." },
        { q: "He ___ milk every morning.", a: ["drink", "drinking", "drinks"], c: 2, r: "Third-person singular 'He' takes 'drinks'." },
        { q: "What is 20 in words?", a: ["Twelve", "Twenty", "Two"], c: 1, r: "20 is written as 'twenty'." },
        { q: "Which one is a vegetable?", a: ["Carrot", "Apple", "Banana"], c: 0, r: "A carrot is a vegetable. Apples and bananas are fruits." },
        { q: "We sleep at ___.", a: ["noon", "night", "morning"], c: 1, r: "People usually sleep at night." },
        { q: "A teacher works in a ___.", a: ["School", "Kitchen", "Garage"], c: 0, r: "Teachers teach pupils at school." },
        { q: "Is it 'a' or 'an' egg?", a: ["a egg", "an egg"], c: 1, r: "Use 'an' before a vowel sound. 'Egg' starts with 'e'." }
      ],
      [
        { q: "A ___ gives us milk.", a: ["Cow", "Cat", "Snake"], c: 0, r: "Cows give us milk." },
        { q: "It ___ a red ball.", a: ["are", "is", "am"], c: 1, r: "Use 'is' with 'it'." },
        { q: "Opposite of 'Hot' is ___.", a: ["Warm", "Cold", "Wet"], c: 1, r: "Cold is the antonym of hot." },
        { q: "We use a ___ to write.", a: ["spoon", "pencil", "plate"], c: 1, r: "A pencil is used for writing." },
        { q: "My mother ___ cakes on Sunday.", a: ["bakes", "bake", "baking"], c: 0, r: "'My mother' is singular, so the verb takes '-s': bakes." },
        { q: "What is 7 + 5 in words?", a: ["Eleven", "Thirteen", "Twelve"], c: 2, r: "7 + 5 = 12 (Twelve)." },
        { q: "Which one is a colour?", a: ["Orange", "Chair", "Rice"], c: 0, r: "Orange is a colour (and also a fruit)." },
        { q: "There are ___ days in a week.", a: ["five", "seven", "ten"], c: 1, r: "A week has seven days." },
        { q: "A farmer works on a ___.", a: ["Farm", "Ship", "Plane"], c: 0, r: "Farmers grow crops and keep animals on a farm." },
        { q: "Is it 'a' or 'an' umbrella?", a: ["a umbrella", "an umbrella"], c: 1, r: "'Umbrella' starts with a vowel sound, so use 'an'." }
      ]
    ],
    level3: [
      [
        { q: "Last week, we ___ to the beach.", a: ["go", "went", "gone"], c: 1, r: "The past tense of 'go' is 'went'." },
        { q: "The ball is ___ the chair and the table.", a: ["between", "under", "in"], c: 0, r: "'Between' means in the middle of two things." },
        { q: "Do you like rice? Yes, I ___.", a: ["am", "do", "can"], c: 1, r: "A 'Do you...?' question is answered with 'Yes, I do'." },
        { q: "___ is your name?", a: ["Where", "When", "What"], c: 2, r: "'What' is used to ask for information like a name." },
        { q: "There ___ three cats in the garden.", a: ["is", "are", "am"], c: 1, r: "'Three cats' is plural, so use 'are'." },
        { q: "Which is a 'Proper Noun'?", a: ["river", "Malaysia", "country"], c: 1, r: "Names of specific places like 'Malaysia' are proper nouns." },
        { q: "This bag is ___ than that one.", a: ["heavy", "heaviest", "heavier"], c: 2, r: "Use the comparative '-er' when comparing two things." },
        { q: "Look! The boys ___ football.", a: ["are playing", "play", "played"], c: 0, r: "'Look!' shows the action is happening now, so use present continuous." },
        { q: "The plural of 'box' is ___.", a: ["boxs", "boxes", "boxies"], c: 1, r: "Nouns ending in -x add '-es': boxes." },
        { q: "A ___ catches fish.", a: ["Fisherman", "Baker", "Tailor"], c: 0, r: "A fisherman catches fish." }
      ],
      [
        { q: "She ___ a letter yesterday.", a: ["write", "wrote", "writes"], c: 1, r: "The past tense of 'write' is 'wrote'." },
        { q: "The picture is ___ the wall.", a: ["on", "under", "between"], c: 0, r: "Things hanging on a wall are 'on' the wall." },
        { q: "Is he your uncle? Yes, he ___.", a: ["does", "is", "are"], c: 1, r: "An 'Is he...?' question is answered with 'Yes, he is'." },
        { q: "___ is your birthday? It's in May.", a: ["When", "Who", "Which"], c: 0, r: "'When' is used to ask about time." },
        { q: "There ___ a book on the desk.", a: ["are", "is", "were"], c: 1, r: "'A book' is singular, so use 'is'." },
        { q: "Which is a 'Common Noun'?", a: ["Ahmad", "Penang", "teacher"], c: 2, r: "'Teacher' is a general name, so it is a common noun." },
        { q: "Mount Kinabalu is the ___ mountain in Malaysia.", a: ["high", "higher", "highest"], c: 2, r: "Use the superlative '-est' when comparing more than two." },
        { q: "My father ___ the car now.", a: ["washes", "is washing", "washed"], c: 1, r: "'Now' shows an action happening at this moment: present continuous." },
        { q: "The plural of 'baby' is ___.", a: ["babys", "babyes", "babies"], c: 2, r: "Consonant + y: change 'y' to 'i' and add '-es': babies." },
        { q: "A ___ makes clothes.", a: ["Tailor", "Pilot", "Dentist"], c: 0, r: "A tailor sews and makes clothes." }
      ]
    ],
    level4: [
      [
        { q: "We ___ television when the lights went out.", a: ["watch", "were watching", "watches"], c: 1, r: "Past continuous shows an action in progress when something else happened." },
        { q: "My sister loves ___.", a: ["dance", "dancing", "danced"], c: 1, r: "After 'love', we often use the -ing form: loves dancing." },
        { q: "This road is ___ than that road.", a: ["narrow", "narrowest", "narrower"], c: 2, r: "Comparing two things uses the comparative: narrower." },
        { q: "___ much is this shirt? RM20.", a: ["How", "What", "Why"], c: 0, r: "'How much' asks about price or amount." },
        { q: "Please turn ___ the fan. It's hot.", a: ["off", "on", "up"], c: 1, r: "To start a fan, we 'turn it on'." },
        { q: "A group of fish is called a ___.", a: ["Herd", "Flock", "School"], c: 2, r: "A group of fish is a 'school'. Sheep come in a 'flock'." },
        { q: "There are only ___ apples in the basket.", a: ["a few", "a little", "much"], c: 0, r: "Use 'a few' with countable nouns like apples." },
        { q: "This pencil is ___. I bought it.", a: ["my", "mine", "me"], c: 1, r: "'Mine' is a possessive pronoun that stands alone." },
        { q: "You ___ talk in the library.", a: ["mustn't", "must", "can"], c: 0, r: "'Mustn't' means it is not allowed." },
        { q: "The party is ___ Saturday.", a: ["in", "at", "on"], c: 2, r: "Use 'on' with days: on Saturday." }
      ],
      [
        { q: "When I arrived, she ___ dinner.", a: ["was cooking", "cooks", "cook"], c: 0, r: "Past continuous: an action in progress at a past moment." },
        { q: "He is good ___ drawing.", a: ["in", "at", "on"], c: 1, r: "We say 'good at' something." },
        { q: "An elephant is ___ than a horse.", a: ["heavier", "heavy", "heaviest"], c: 0, r: "Comparing two animals uses the comparative: heavier." },
        { q: "___ are you crying? I lost my toy.", a: ["Where", "Why", "Who"], c: 1, r: "'Why' asks for a reason." },
        { q: "Please pick ___ the rubbish.", a: ["up", "on", "off"], c: 0, r: "'Pick up' means to lift something from the ground." },
        { q: "A group of cows is called a ___.", a: ["Pride", "Herd", "Swarm"], c: 1, r: "A group of cows is a 'herd'. Bees come in a 'swarm'." },
        { q: "There is ___ sugar in the jar.", a: ["a few", "many", "a little"], c: 2, r: "Use 'a little' with uncountable nouns like sugar." },
        { q: "Is this your book? No, it's ___.", a: ["her", "hers", "she"], c: 1, r: "'Hers' is a possessive pronoun that stands alone." },
        { q: "You ___ go to bed early. You look tired.", a: ["should", "shouldn't", "mustn't"], c: 0, r: "'Should' gives advice." },
        { q: "School starts ___ 7.30 a.m.", a: ["on", "in", "at"], c: 2, r: "Use 'at' with clock times." }
      ]
    ],
    level5: [
      [
        { q: "If you heat ice, it ___.", a: ["melts", "melted", "will melted"], c: 0, r: "Zero conditional (general truth): if + present, present." },
        { q: "I have known her ___ five years.", a: ["since", "for", "from"], c: 1, r: "Use 'for' with a length of time; 'since' with a starting point." },
        { q: "Either you ___ your brother must clean the room.", a: ["nor", "and", "or"], c: 2, r: "'Either' pairs with 'or'. 'Neither' pairs with 'nor'." },
        { q: "The letter was written ___ Aminah.", a: ["by", "from", "with"], c: 0, r: "In passive voice, the doer is introduced with 'by'." },
        { q: "This is the bag ___ I bought yesterday.", a: ["who", "which", "whom"], c: 1, r: "Use 'which' (or 'that') for things." },
        { q: "The plural of 'child' is ___.", a: ["childs", "childrens", "children"], c: 2, r: "'Child' has an irregular plural: children." },
        { q: "He avoided ___ the question.", a: ["answering", "to answer", "answer"], c: 0, r: "After 'avoid', use the -ing form." },
        { q: "She is afraid ___ spiders.", a: ["at", "of", "with"], c: 1, r: "We say 'afraid of' something." },
        { q: "The information ___ useful.", a: ["are", "were", "is"], c: 2, r: "'Information' is uncountable, so it takes 'is'." },
        { q: "She ___ just left the office.", a: ["has", "have", "is"], c: 0, r: "Present perfect with 'she': has + past participle." }
      ],
      [
        { q: "If I see Ali, I ___ him the message.", a: ["give", "will give", "gave"], c: 1, r: "First conditional: if + present, will + verb." },
        { q: "They have lived in Ipoh ___ 2015.", a: ["for", "since", "ago"], c: 1, r: "Use 'since' with a starting point in time." },
        { q: "Both Amin ___ Hafiz like football.", a: ["or", "nor", "and"], c: 2, r: "'Both' pairs with 'and'." },
        { q: "The window was broken ___ the ball.", a: ["by", "of", "at"], c: 0, r: "Passive voice: the cause is introduced with 'by'." },
        { q: "The girl ___ won the race is my cousin.", a: ["which", "who", "whose"], c: 1, r: "Use 'who' for people." },
        { q: "The plural of 'tooth' is ___.", a: ["teeth", "tooths", "toothes"], c: 0, r: "'Tooth' has an irregular plural: teeth." },
        { q: "Do you mind ___ the door?", a: ["close", "to close", "closing"], c: 2, r: "After 'mind', use the -ing form." },
        { q: "He is proud ___ his son.", a: ["on", "of", "for"], c: 1, r: "We say 'proud of' someone." },
        { q: "The furniture in this room ___ new.", a: ["is", "are", "were"], c: 0, r: "'Furniture' is uncountable, so it takes 'is'." },
        { q: "We ___ never been to Sabah.", a: ["has", "have", "are"], c: 1, r: "Present perfect with 'we': have + past participle." }
      ]
    ],
    level6: [
      [
        { q: "Select the correctly punctuated sentence:", a: ["i like durians.", "I like durians.", "I like durians"], c: 1, r: "A sentence starts with a capital letter and ends with a full stop." },
        { q: "The dog wagged ___ tail.", a: ["it's", "its", "it"], c: 1, r: "'Its' shows possession. 'It's' means 'it is'." },
        { q: "Which is a synonym for 'Begin'?", a: ["Start", "End", "Stop"], c: 0, r: "'Begin' and 'start' have the same meaning." },
        { q: "She sings ___ than her sister.", a: ["beautiful", "more beautifully", "most beautiful"], c: 1, r: "Comparing how two people sing uses the comparative adverb 'more beautifully'." },
        { q: "They ___ a sandcastle last holiday.", a: ["build", "builds", "built"], c: 2, r: "The past tense of 'build' is 'built'." },
        { q: "Which word is a noun?", a: ["Quickly", "Garden", "Jump"], c: 1, r: "A noun is a person, place or thing. 'Garden' is a place." },
        { q: "The cat jumped ___ the wall.", a: ["over", "at", "of"], c: 0, r: "'Over' shows movement across the top of something." },
        { q: "Listen! Someone ___ at the door.", a: ["knocks", "is knocking", "knocked"], c: 1, r: "'Listen!' shows it is happening now: present continuous." },
        { q: "Next year, my brother ___ to university.", a: ["went", "goes", "will go"], c: 2, r: "'Next year' refers to the future: will + verb." },
        { q: "Which is an adverb?", a: ["Slowly", "Slow", "Slowness"], c: 0, r: "Adverbs often end in '-ly' and describe how something is done." }
      ],
      [
        { q: "Select the correctly punctuated sentence:", a: ["What a lovely day!", "what a lovely day!", "What a lovely day?"], c: 0, r: "An exclamation starts with a capital letter and ends with '!'." },
        { q: "The children washed ___ hands.", a: ["there", "their", "they're"], c: 1, r: "'Their' shows possession. 'They're' means 'they are'." },
        { q: "Which is an antonym for 'Brave'?", a: ["Bold", "Cowardly", "Strong"], c: 1, r: "An antonym has the opposite meaning. 'Cowardly' is the opposite of brave." },
        { q: "Ali ran ___ of all the boys.", a: ["fast", "faster", "fastest"], c: 2, r: "Comparing more than two uses the superlative: fastest." },
        { q: "I ___ my keys yesterday.", a: ["lose", "lost", "losed"], c: 1, r: "The past tense of 'lose' is 'lost'." },
        { q: "Which word is a pronoun?", a: ["They", "Table", "Red"], c: 0, r: "A pronoun replaces a noun: I, you, he, she, they." },
        { q: "The ship sailed ___ the sea.", a: ["across", "under", "into"], c: 0, r: "'Across' means from one side to the other." },
        { q: "Mother ___ in the kitchen at the moment.", a: ["cooks", "cooked", "is cooking"], c: 2, r: "'At the moment' shows present continuous." },
        { q: "I ___ you later. I promise.", a: ["call", "will call", "called"], c: 1, r: "A promise about the future uses 'will'." },
        { q: "Which is a conjunction?", a: ["Because", "Beautiful", "Book"], c: 0, r: "A conjunction joins clauses: and, but, because, so." }
      ]
    ]
  },
  secondary: {
    level1: [
      [
        { q: "You ___ wear a helmet when riding a motorcycle.", a: ["must", "might", "would"], c: 0, r: "'Must' shows a rule or strong obligation." },
        { q: "She has worked here ___ January.", a: ["for", "since", "during"], c: 1, r: "'Since' is used with a starting point in time." },
        { q: "If it ___ tomorrow, we will cancel the trip.", a: ["rain", "rains", "rained"], c: 1, r: "First conditional: if + present simple (rains), will + verb." },
        { q: "Choose the compound word:", a: ["Classroom", "Quickly", "Happiness"], c: 0, r: "'Classroom' joins two words: class + room." },
        { q: "Mathematics ___ my favourite subject.", a: ["are", "is", "were"], c: 1, r: "Subjects ending in -s (mathematics, physics) take a singular verb." },
        { q: "You are coming, ___ you?", a: ["are", "aren't", "don't"], c: 1, r: "A positive statement takes a negative question tag." },
        { q: "She is good at ___ problems.", a: ["solve", "solving", "solved"], c: 1, r: "After a preposition ('at'), use the -ing form." },
        { q: "This is the day ___ we first met.", a: ["where", "which", "when"], c: 2, r: "Use 'when' for a time." },
        { q: "He wants to be ___ engineer.", a: ["a", "an", "the"], c: 1, r: "'Engineer' starts with a vowel sound, so use 'an'." },
        { q: "I ___ my homework yet.", a: ["didn't finish", "haven't finished", "don't finish"], c: 1, r: "'Yet' is used with present perfect in negatives." }
      ],
      [
        { q: "___ you help me carry this box?", a: ["Could", "Must", "Should"], c: 0, r: "'Could you...?' is a polite request." },
        { q: "We have been waiting ___ two hours.", a: ["since", "for", "in"], c: 1, r: "'For' is used with a length of time." },
        { q: "If I ___ a bird, I would fly.", a: ["am", "was", "were"], c: 2, r: "Second conditional uses 'were' for all subjects in formal English." },
        { q: "Choose the compound word:", a: ["Running", "Sunflower", "Careful"], c: 1, r: "'Sunflower' joins two words: sun + flower." },
        { q: "The scissors ___ on the table.", a: ["is", "are", "was"], c: 1, r: "'Scissors' is always plural, so use 'are'." },
        { q: "He can't swim, ___ he?", a: ["can", "can't", "does"], c: 0, r: "A negative statement takes a positive question tag." },
        { q: "Thank you for ___ me.", a: ["help", "helped", "helping"], c: 2, r: "After the preposition 'for', use the -ing form." },
        { q: "The man ___ car was stolen called the police.", a: ["who", "whose", "which"], c: 1, r: "'Whose' shows possession." },
        { q: "She is ___ only child in her family.", a: ["a", "an", "the"], c: 2, r: "Use 'the' for something unique: the only child." },
        { q: "I ___ already eaten.", a: ["has", "have", "am"], c: 1, r: "Present perfect with 'I': have + past participle." }
      ]
    ],
    level2: [
      [
        { q: "The museum was opened ___ 2005.", a: ["on", "at", "in"], c: 2, r: "Use 'in' with years." },
        { q: "She prefers walking ___ driving.", a: ["than", "to", "over than"], c: 1, r: "'Prefer A to B' is the correct pattern." },
        { q: "The children ___ playing in the park.", a: ["is", "are", "was"], c: 1, r: "'Children' is plural, so use 'are'." },
        { q: "Although it was late, ___.", a: ["but he kept working", "he kept working", "so he kept working"], c: 1, r: "Don't use 'but' or 'so' after 'although' in the same sentence." },
        { q: "You ___ bring your passport. It is required.", a: ["needn't", "must", "mustn't"], c: 1, r: "'Must' shows something is required." },
        { q: "The harder you train, the ___ you become.", a: ["strong", "strongest", "stronger"], c: 2, r: "The pattern is 'the + comparative, the + comparative'." },
        { q: "When I got home, my brother ___ to bed.", a: ["had gone", "goes", "has gone"], c: 0, r: "Past perfect shows an action completed before another past action." },
        { q: "Which is a synonym for 'Rapid'?", a: ["Slow", "Quick", "Calm"], c: 1, r: "'Rapid' means quick." },
        { q: "I will wait here until you ___.", a: ["will come", "come", "came"], c: 1, r: "After time words like 'until', use present simple for the future." },
        { q: "It's high time we ___ a decision.", a: ["made", "make", "will make"], c: 0, r: "'It's (high) time + subject + past simple' is a fixed pattern." }
      ],
      [
        { q: "He was born ___ 15 March 2010.", a: ["in", "on", "at"], c: 1, r: "Use 'on' with specific dates." },
        { q: "I would rather stay home ___ go out.", a: ["than", "to", "from"], c: 0, r: "'Would rather A than B' is the correct pattern." },
        { q: "Physics ___ a difficult subject for some students.", a: ["are", "were", "is"], c: 2, r: "'Physics' is a singular subject." },
        { q: "In spite of the rain, ___.", a: ["they went out", "but they went out", "so they went out"], c: 0, r: "Don't add 'but' or 'so' after 'in spite of'." },
        { q: "You ___ come if you don't want to.", a: ["mustn't", "needn't", "must"], c: 1, r: "'Needn't' means it is not necessary." },
        { q: "The older he gets, the ___ he becomes.", a: ["wise", "wiser", "wisest"], c: 1, r: "'The + comparative, the + comparative'." },
        { q: "She ___ the book before she watched the film.", a: ["has read", "had read", "reads"], c: 1, r: "Past perfect for the earlier of two past actions." },
        { q: "Which is a synonym for 'Ancient'?", a: ["Modern", "Old", "New"], c: 1, r: "'Ancient' means very old." },
        { q: "Call me when you ___ at the station.", a: ["arrive", "will arrive", "arrived"], c: 0, r: "After 'when' for future time, use present simple." },
        { q: "Let's go before it ___ dark.", a: ["gets", "will get", "got"], c: 0, r: "After 'before' for future time, use present simple." }
      ]
    ],
    level3: [
      [
        { q: "No sooner ___ we sat down than the phone rang.", a: ["did", "had", "have"], c: 1, r: "'No sooner had + subject + past participle ... than' is the pattern." },
        { q: "I wish I ___ speak Japanese.", a: ["can", "could", "will"], c: 1, r: "After 'wish' for the present, use past forms: could." },
        { q: "She is used to ___ in a big city.", a: ["live", "living", "lived"], c: 1, r: "'Be used to' + -ing means familiar with something." },
        { q: "I can't help ___ when I see that video.", a: ["laugh", "laughing", "to laugh"], c: 1, r: "'Can't help' is followed by the -ing form." },
        { q: "Each of the students ___ a laptop.", a: ["have", "has", "are having"], c: 1, r: "'Each of' takes a singular verb." },
        { q: "He denied ___ the money.", a: ["to take", "taking", "take"], c: 1, r: "'Deny' is followed by the -ing form." },
        { q: "If she had studied, she ___ the exam.", a: ["would pass", "would have passed", "will pass"], c: 1, r: "Third conditional: if + past perfect, would have + past participle." },
        { q: "Which word means 'to make worse'?", a: ["Aggravate", "Alleviate", "Elevate"], c: 0, r: "'Aggravate' means to make worse. 'Alleviate' means to ease." },
        { q: "That's the boy ___ father is a doctor.", a: ["who", "whom", "whose"], c: 2, r: "'Whose' shows possession." },
        { q: "The teacher let us ___ early.", a: ["to leave", "leave", "leaving"], c: 1, r: "'Let + object + bare infinitive' (no 'to')." }
      ],
      [
        { q: "Not only ___ late, but he also forgot his book.", a: ["he was", "was he", "he is"], c: 1, r: "After a negative opener like 'Not only', invert the subject and verb." },
        { q: "I wish I ___ to the party last night.", a: ["went", "had gone", "have gone"], c: 1, r: "After 'wish' for the past, use past perfect." },
        { q: "My grandfather used to ___ a bicycle to work.", a: ["ride", "riding", "rode"], c: 0, r: "'Used to + base verb' describes a past habit." },
        { q: "Would you mind ___ the window?", a: ["open", "to open", "opening"], c: 2, r: "'Would you mind' is followed by the -ing form." },
        { q: "Everyone ___ excited about the trip.", a: ["are", "is", "were"], c: 1, r: "'Everyone' takes a singular verb." },
        { q: "She regretted ___ the truth.", a: ["not telling", "not tell", "to not told"], c: 0, r: "'Regret' + -ing refers to something done in the past." },
        { q: "If I had left earlier, I ___ the bus.", a: ["wouldn't miss", "wouldn't have missed", "won't miss"], c: 1, r: "Third conditional result: would (not) have + past participle." },
        { q: "Which word means 'very tired'?", a: ["Exhausted", "Energetic", "Excited"], c: 0, r: "'Exhausted' means extremely tired." },
        { q: "The person to ___ I spoke was very kind.", a: ["who", "whom", "which"], c: 1, r: "After a preposition ('to'), use 'whom' for people." },
        { q: "My parents made me ___ my room.", a: ["tidy", "to tidy", "tidying"], c: 0, r: "'Make + object + bare infinitive' (no 'to')." }
      ]
    ],
    level4: [
      [
        { q: "Never ___ such a big crowd.", a: ["I have seen", "have I seen", "I saw"], c: 1, r: "After 'Never' at the start, invert: have I seen." },
        { q: "It's late. I'd rather we ___ home now.", a: ["go", "went", "going"], c: 1, r: "'Would rather + subject + past simple' for present preferences about others." },
        { q: "The number of students ___ increasing.", a: ["are", "is", "have"], c: 1, r: "'The number of' takes a singular verb. ('A number of' takes plural.)" },
        { q: "She insisted ___ paying the bill.", a: ["on", "in", "at"], c: 0, r: "We say 'insist on' + -ing." },
        { q: "Little ___ know what was about to happen.", a: ["they did", "did they", "they do"], c: 1, r: "After 'Little' as a negative opener, invert: did they." },
        { q: "He recommended ___ the museum.", a: ["to visit", "visiting", "visit"], c: 1, r: "'Recommend' is followed by the -ing form (or a that-clause)." },
        { q: "If only it ___ raining!", a: ["stops", "would stop", "will stop"], c: 1, r: "'If only + would' expresses a wish for something to change." },
        { q: "A number of people ___ complained.", a: ["has", "have", "is"], c: 1, r: "'A number of' means 'many', so it takes a plural verb." },
        { q: "My shoes need ___.", a: ["repairing", "repair", "to repairing"], c: 0, r: "'Need + -ing' has a passive meaning: need to be repaired." },
        { q: "___ his illness, he finished the race.", a: ["Despite", "Although", "However"], c: 0, r: "'Despite' is followed by a noun. 'Although' needs a clause." }
      ],
      [
        { q: "Rarely ___ such dedication.", a: ["we see", "do we see", "we do see"], c: 1, r: "After 'Rarely' at the start, invert: do we see." },
        { q: "I'd rather ___ at home tonight.", a: ["stay", "to stay", "staying"], c: 0, r: "'Would rather + base verb' when talking about yourself." },
        { q: "Neither the teacher nor the students ___ ready.", a: ["was", "were", "is"], c: 1, r: "With 'neither...nor', the verb agrees with the nearer subject (students → were)." },
        { q: "He apologised ___ being late.", a: ["for", "of", "about"], c: 0, r: "We say 'apologise for' something." },
        { q: "Only after the meeting ___ the problem.", a: ["I understood", "did I understand", "I did understand"], c: 1, r: "'Only after...' at the start causes inversion." },
        { q: "They considered ___ to Melaka.", a: ["to move", "moving", "move"], c: 1, r: "'Consider' is followed by the -ing form." },
        { q: "If only I ___ so much money last month.", a: ["didn't spend", "hadn't spent", "won't spend"], c: 1, r: "'If only + past perfect' expresses regret about the past." },
        { q: "The majority of voters ___ in favour.", a: ["was", "were", "is"], c: 1, r: "'The majority of + plural noun' usually takes a plural verb." },
        { q: "The grass needs ___. It's too long.", a: ["cutting", "cut", "to cutting"], c: 0, r: "'Need + -ing' has a passive meaning: needs to be cut." },
        { q: "___ working hard, she failed the test.", a: ["Although", "In spite of", "Even"], c: 1, r: "'In spite of' is followed by a noun or -ing form." }
      ]
    ],
    level5: [
      [
        { q: "By the time you arrive, we ___ dinner.", a: ["will have finished", "finished", "have finished"], c: 0, r: "Future perfect: an action completed before a future time." },
        { q: "Barely ___ the station when the train left.", a: ["we had reached", "had we reached", "we reached"], c: 1, r: "'Barely' at the start causes inversion: had we reached." },
        { q: "Had it not been for the map, we ___ lost.", a: ["would get", "would have got", "will get"], c: 1, r: "Inverted third conditional: would have + past participle." },
        { q: "He was charged ___ fraud.", a: ["of", "with", "for"], c: 1, r: "We say 'charged with' a crime ('accused of')." },
        { q: "She objects to ___ like a child.", a: ["treat", "being treated", "be treated"], c: 1, r: "'Object to' + -ing; passive: being treated." },
        { q: "Which is a synonym for 'Meticulous'?", a: ["Careless", "Thorough", "Quick"], c: 1, r: "'Meticulous' means very careful and thorough." },
        { q: "Not until he left ___ how much I missed him.", a: ["I realised", "did I realise", "I did realise"], c: 1, r: "'Not until...' at the start causes inversion in the main clause." },
        { q: "Few people ___ about the change.", a: ["know", "knows", "knowing"], c: 0, r: "'Few people' is plural, so use 'know'." },
        { q: "The scientist, ___ discovery changed medicine, won an award.", a: ["who", "whose", "which"], c: 1, r: "'Whose' shows possession (the scientist's discovery)." },
        { q: "She talks as though she ___ everything.", a: ["knows", "knew", "has known"], c: 1, r: "'As though' for something unreal takes the past form." }
      ],
      [
        { q: "This time next week, I ___ on a beach.", a: ["will be lying", "lie", "lay"], c: 0, r: "Future continuous: an action in progress at a future time." },
        { q: "Only then ___ the truth.", a: ["she learned", "did she learn", "she did learn"], c: 1, r: "'Only then' at the start causes inversion." },
        { q: "Should you need help, ___ me.", a: ["call", "called", "calling"], c: 0, r: "'Should you need...' is an inverted first conditional: imperative result." },
        { q: "The company was fined ___ polluting the river.", a: ["of", "for", "with"], c: 1, r: "We say 'fined for' doing something." },
        { q: "He resents ___ what to do.", a: ["telling", "being told", "to be told"], c: 1, r: "'Resent' + -ing; passive meaning: being told." },
        { q: "Which is an antonym for 'Abundant'?", a: ["Plentiful", "Scarce", "Rich"], c: 1, r: "'Abundant' means plenty; 'scarce' means very little." },
        { q: "So tired ___ that she fell asleep at once.", a: ["she was", "was she", "she is"], c: 1, r: "'So + adjective' at the start causes inversion." },
        { q: "A lot of the money ___ been spent.", a: ["has", "have", "are"], c: 0, r: "'Money' is uncountable, so 'a lot of the money' takes 'has'." },
        { q: "The village, ___ we visited last year, has changed.", a: ["where", "which", "who"], c: 1, r: "Use 'which' when the clause needs an object (we visited it)." },
        { q: "It's as if he ___ a ghost.", a: ["sees", "had seen", "has seen"], c: 1, r: "'As if' for an unreal past event takes the past perfect." }
      ]
    ]
  }
};
