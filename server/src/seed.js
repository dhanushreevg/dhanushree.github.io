const topics = [
  ['artificial-intelligence', 'Artificial Intelligence', 'Understand how machines can reason, plan, and solve problems.', 'sparkles', 'violet', 'Beginner'],
  ['machine-learning', 'Machine Learning', 'Teach computers to learn patterns from examples and experience.', 'brain-circuit', 'blue', 'Beginner'],
  ['deep-learning', 'Deep Learning', 'Explore layered neural networks inspired by the human brain.', 'network', 'pink', 'Beginner'],
  ['natural-language-processing', 'Natural Language Processing', 'Discover how computers work with human language.', 'message-circle', 'orange', 'Beginner'],
  ['computer-vision', 'Computer Vision', 'Help machines interpret and understand images and video.', 'scan-eye', 'cyan', 'Beginner'],
  ['generative-ai', 'Generative AI', 'Learn how models create new text, images, audio, and ideas.', 'wand-sparkles', 'purple', 'Beginner'],
];

const lessonContent = [
  {
    title: 'What is Artificial Intelligence?',
    summary: 'A practical introduction to the idea of intelligent machines, their capabilities, and the choices we make when building them.',
    minutes: 8,
    concepts: ['Narrow AI', 'Perception and reasoning', 'Data, models, and decisions'],
    example: 'A maps app compares road conditions and suggests a route. It does not “think” like a person; it uses data and an objective to make a useful prediction.',
    applications: ['Navigation and route planning', 'Accessibility tools', 'Recommendation systems'],
  },
  {
    title: 'Machine Learning: Learning from Data',
    summary: 'See how a machine learning model learns a useful pattern from example data instead of a list of hand-written rules.',
    minutes: 10,
    concepts: ['Features and labels', 'Training and testing', 'Generalization'],
    example: 'Given past home sales, a model learns relationships between size, location, and price, then estimates a price for a home it has not seen.',
    applications: ['Spam filtering', 'Demand forecasting', 'Quality inspection'],
  },
  {
    title: 'Neural Networks and Deep Learning',
    summary: 'Build an intuition for neural networks, layers, and why deep learning can find patterns in complex data.',
    minutes: 11,
    concepts: ['Neurons and weights', 'Layers', 'Training with examples'],
    example: 'In image recognition, early layers may notice edges while later layers combine them into shapes and recognizable objects.',
    applications: ['Speech recognition', 'Image classification', 'Language models'],
  },
  {
    title: 'How Computers Process Language',
    summary: 'Explore how text becomes data a model can work with, and how language systems identify meaning and intent.',
    minutes: 9,
    concepts: ['Tokenization', 'Embeddings', 'Language tasks'],
    example: 'A support chatbot can classify “I can’t log in” as an account-access issue, then suggest relevant help articles.',
    applications: ['Translation', 'Search', 'Text summarization'],
  },
  {
    title: 'Teaching Machines to See',
    summary: 'Learn how computer vision turns pixels into useful information about objects, scenes, and movement.',
    minutes: 9,
    concepts: ['Pixels and image features', 'Classification', 'Object detection'],
    example: 'A recycling line can use a camera model to locate bottles and cans so a robot can sort them into different bins.',
    applications: ['Medical image support', 'Assistive technology', 'Manufacturing'],
  },
  {
    title: 'A First Look at Generative AI',
    summary: 'Understand how generative models learn patterns in data to produce new content, and where careful human judgment matters.',
    minutes: 10,
    concepts: ['Generative models', 'Prompts and outputs', 'Limitations and evaluation'],
    example: 'A writing assistant can draft several versions of an explanation from a prompt; a person still checks accuracy and tone.',
    applications: ['Drafting and brainstorming', 'Creative exploration', 'Code suggestions'],
  },
];

const additionalLessons = [
  {
    topic: 'artificial-intelligence',
    sortOrder: 2,
    title: 'Where AI Fits Into Everyday Life',
    summary: 'Connect the big idea of artificial intelligence to tools people use for travel, accessibility, learning, and everyday decisions.',
    minutes: 7,
    concepts: ['Inputs and outputs', 'Human oversight', 'Useful narrow systems'],
    example: 'A speech-to-text tool turns spoken words into captions. It performs a focused task, and a person can correct the transcript when context is missing.',
    applications: ['Live captions', 'Route suggestions', 'Assistive communication'],
  },
  {
    topic: 'machine-learning',
    sortOrder: 2,
    title: 'A Model’s Learning Loop',
    summary: 'Follow a beginner-friendly training loop: prepare examples, make predictions, measure mistakes, and improve carefully.',
    minutes: 8,
    concepts: ['Training loop', 'Loss and feedback', 'Unseen examples'],
    example: 'A plant model makes a guess from leaf measurements, compares that guess with labeled examples, and adjusts before being checked on new plants.',
    applications: ['Model evaluation', 'Fraud alerts', 'Predictive maintenance'],
  },
  {
    topic: 'deep-learning',
    sortOrder: 2,
    title: 'What Makes a Network Deep?',
    summary: 'See how a network’s layers build representations from simpler patterns, and why more layers do not automatically mean better results.',
    minutes: 8,
    concepts: ['Representations', 'Hidden layers', 'Model capacity'],
    example: 'For a photo, one layer may respond to edges, a later layer to textures, and another to combinations that resemble an object.',
    applications: ['Image recognition', 'Voice assistants', 'Document understanding'],
  },
  {
    topic: 'natural-language-processing',
    sortOrder: 2,
    title: 'From Words to Tokens',
    summary: 'Learn how language models split text into smaller pieces and use numerical representations to work with those pieces.',
    minutes: 7,
    concepts: ['Tokens', 'Context', 'Embeddings'],
    example: 'A search system can represent related phrases such as “car”, “vehicle”, and “automobile” in a way that helps retrieve similar results.',
    applications: ['Semantic search', 'Translation', 'Question answering'],
  },
  {
    topic: 'computer-vision',
    sortOrder: 2,
    title: 'From Image Labels to Objects',
    summary: 'Compare image classification with object detection and segmentation, three ways a vision model can describe an image.',
    minutes: 8,
    concepts: ['Classification', 'Bounding boxes', 'Segmentation masks'],
    example: 'A wildlife camera might classify a whole image as “deer”, detect each deer with a box, or mark the exact pixels belonging to each animal.',
    applications: ['Wildlife monitoring', 'Road safety systems', 'Medical image analysis'],
  },
  {
    topic: 'generative-ai',
    sortOrder: 2,
    title: 'Prompts, Outputs, and Good Judgment',
    summary: 'Practice giving a generative tool clear context, then check its output for accuracy, privacy, and fit for purpose.',
    minutes: 8,
    concepts: ['Prompt context', 'Output review', 'Privacy and limitations'],
    example: 'A learner can ask for a plain-language explanation with an everyday analogy, then verify key claims against a trusted source.',
    applications: ['Brainstorming', 'Drafting explanations', 'Creative prototypes'],
  },
];

const algorithms = [
  ['linear-regression', 'Linear Regression', 'Supervised · Regression', 'Predicts a continuous number by fitting a line (or plane) through example data.', 'It finds coefficients that minimize the squared difference between predicted and observed values.', 'Estimate a house price from its floor area. The fitted line captures the overall trend, not every individual sale.', 'blue'],
  ['logistic-regression', 'Logistic Regression', 'Supervised · Classification', 'Estimates the probability that an example belongs to a class.', 'A weighted combination of input features is passed through a sigmoid function to produce a value between zero and one.', 'Estimate whether an email is spam from signals such as sender reputation and message features.', 'violet'],
  ['decision-trees', 'Decision Trees', 'Supervised · Both', 'Makes predictions through a sequence of easy-to-follow feature questions.', 'At each node, the algorithm chooses a split that separates the training examples; leaf nodes hold predictions.', 'A plant identifier might ask about leaf shape, then flower color, narrowing down the likely species.', 'orange'],
  ['k-nearest-neighbors', 'K-Nearest Neighbors', 'Supervised · Both', 'Predicts using the labels or values of the most similar examples nearby.', 'It measures distance to stored training examples and uses the closest k examples to vote or average.', 'Recommend a film by looking at the preferences of viewers with similar ratings.', 'cyan'],
  ['random-forest', 'Random Forest', 'Supervised · Both', 'Combines many decision trees to make a more stable prediction.', 'Each tree trains on a varied sample of data and features; their votes or averages are combined.', 'Estimate whether a delivery may arrive late by combining many trees that consider route, time, and weather.', 'pink'],
  ['k-means-clustering', 'K-Means Clustering', 'Unsupervised · Clustering', 'Groups examples into k clusters based on similarity, without pre-labeled answers.', 'It repeatedly assigns examples to their nearest center and updates each center to the cluster average.', 'Group music listeners by listening patterns to explore broad, unlabeled preference segments.', 'purple'],
  ['support-vector-machines', 'Support Vector Machines', 'Supervised · Classification', 'Separates classes by finding a boundary with the widest possible margin.', 'The model focuses on the examples closest to the boundary; kernels can model curved boundaries.', 'Classify flowers using petal measurements by finding a boundary between species.', 'blue'],
];

const tutorials = [
  ['python-basics', 'Your First Python Steps', 'Python basics', 'Use print, comments, and readable code to make a first tiny program.', 'print("Hello, AI Explorer!")\n\n# Python runs instructions from top to bottom\nprint("Let’s learn by building.")'],
  ['variables-and-types', 'Variables and Data Types', 'Python basics', 'Store useful values and work with text, whole numbers, decimals, and booleans.', 'name = "Ada"\nlessons_complete = 3\nprogress = 0.75\nis_learning = True\n\nprint(name, lessons_complete)'],
  ['conditions-and-loops', 'Conditions and Loops', 'Python basics', 'Make decisions with if statements and repeat work with loops.', 'scores = [82, 91, 67]\n\nfor score in scores:\n    if score >= 70:\n        print("Pass:", score)\n    else:\n        print("Try again:", score)'],
  ['functions', 'Reusable Functions', 'Python basics', 'Bundle a useful operation into a function you can call again.', 'def greet(learner):\n    return f"Welcome, {learner}!"\n\nmessage = greet("Sam")\nprint(message)'],
  ['lists-and-dictionaries', 'Lists and Dictionaries', 'Python basics', 'Organize collections of values and look up information by name.', 'lesson = {\n    "title": "Machine Learning",\n    "minutes": 10,\n    "topics": ["data", "models"]\n}\n\nprint(lesson["title"])'],
  ['numpy-basics', 'Arrays with NumPy', 'AI & data tools', 'Represent numerical data as arrays and calculate across many values at once.', 'import numpy as np\n\nhours = np.array([1.0, 2.0, 3.0])\nscores = np.array([55, 68, 81])\n\nprint(scores.mean())\nprint(hours * 2)'],
  ['pandas-basics', 'Explore Data with Pandas', 'AI & data tools', 'Use a DataFrame to inspect, select, and summarize table-shaped data.', 'import pandas as pd\n\ndata = {\n    "hours_practiced": [1, 2, 3],\n    "quiz_score": [55, 68, 81]\n}\nframe = pd.DataFrame(data)\n\nprint(frame.describe())'],
  ['first-ml-example', 'A Tiny Machine Learning Example', 'AI & data tools', 'See the shape of a simple supervised learning workflow with scikit-learn.', 'from sklearn.linear_model import LinearRegression\n\nhours = [[1], [2], [3], [4]]\nscores = [52, 61, 73, 82]\n\nmodel = LinearRegression()\nmodel.fit(hours, scores)\nprint(model.predict([[5]]))'],
];

const questions = [
  ['What is the main idea behind machine learning?', ['Writing every rule by hand', 'Learning patterns from example data', 'Making computers run faster', 'Storing data in the cloud'], 1, 'Machine learning uses examples to learn patterns that can help make predictions or decisions.', 'Machine Learning'],
  ['Which task is a classic example of classification?', ['Predict tomorrow’s temperature', 'Estimate a home’s price', 'Label an email as spam or not spam', 'Calculate the average age'], 2, 'Classification predicts a category, such as spam or not spam.', 'Machine Learning'],
  ['What does a training dataset help a model do?', ['Learn patterns during training', 'Replace the computer operating system', 'Guarantee every prediction is correct', 'Encrypt all user files'], 0, 'Training data gives the model examples from which it learns patterns.', 'Machine Learning'],
  ['Which algorithm is commonly used to predict a continuous value?', ['K-Means', 'Linear Regression', 'Decision Tree classifier only', 'Tokenization'], 1, 'Linear regression models relationships to estimate numeric values such as prices.', 'Algorithms'],
  ['What is a feature in a machine learning dataset?', ['An input variable used by a model', 'A model’s final prediction only', 'A computer’s graphics card', 'An unrelated file'], 0, 'Features are the input measurements or attributes the model uses to make a prediction.', 'Machine Learning'],
  ['What is one purpose of a test dataset?', ['To evaluate how a model performs on unseen examples', 'To teach the model the answers repeatedly', 'To replace the training data', 'To choose the programming language'], 0, 'A separate test set gives an estimate of performance on data not used to fit the model.', 'Machine Learning'],
  ['What does a neural network consist of?', ['Connected layers of computational units', 'Only a list of handwritten rules', 'A database table', 'A single image file'], 0, 'Neural networks contain connected units arranged in layers that transform input data.', 'Deep Learning'],
  ['Which task is part of Natural Language Processing?', ['Translating a sentence', 'Measuring a table leg', 'Cooling a processor', 'Compressing a folder'], 0, 'Translation is a language task, so it belongs to NLP.', 'NLP'],
  ['What does computer vision help a computer work with?', ['Images and video', 'Only spreadsheets', 'Network passwords', 'Audio cables'], 0, 'Computer vision develops methods for interpreting visual information such as images and video.', 'Computer Vision'],
  ['What is a common use of K-Means?', ['Grouping similar examples without labels', 'Predicting a numeric value from a line', 'Translating code to machine instructions', 'Hashing a password'], 0, 'K-Means is an unsupervised algorithm that groups similar examples into clusters.', 'Algorithms'],
  ['What does a generative AI model do?', ['Creates new content based on learned patterns', 'Only sorts numbers', 'Guarantees facts are correct', 'Deletes training data'], 0, 'Generative models produce new outputs such as text or images, but those outputs still need evaluation.', 'Generative AI'],
  ['Why should a model be evaluated on data it did not train on?', ['To check whether it generalizes to new examples', 'To make the dataset larger automatically', 'To remove all possible bias', 'To guarantee perfect accuracy'], 0, 'Unseen data helps reveal whether learned patterns generalize beyond the training examples.', 'Responsible AI'],
];

function insertMany(database, table, columns, rows) {
  const placeholders = columns.map(() => '?').join(', ');
  const insert = database.prepare(`INSERT OR IGNORE INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`);
  const insertAll = database.transaction((values) => values.forEach((value) => insert.run(...value)));
  insertAll(rows);
}

export function seedDatabase(database) {
  insertMany(database, 'topics', ['slug', 'title', 'description', 'icon', 'color', 'level', 'sort_order'],
    topics.map((topic, index) => [...topic, index + 1]));

  const lessonRows = [...lessonContent, ...additionalLessons].map((item, index) => {
    const topicSlug = item.topic ?? topics[index][0];
    const topic = topics.find(([slug]) => slug === topicSlug);
    const topicIndex = topics.findIndex(([slug]) => slug === topicSlug);
    return [
      topicSlug,
      topic[0],
      item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      item.title,
      item.summary,
      JSON.stringify({
        explanation: item.summary,
        concepts: item.concepts,
        example: item.example,
        applications: item.applications,
        relatedTopics: topics.filter((_, relatedIndex) => relatedIndex !== topicIndex).slice(0, 3).map((related) => ({ title: related[1], slug: related[0] })),
      }),
      item.minutes,
      item.sortOrder ?? 1,
    ];
  });
  const topicIds = database.prepare('SELECT id, slug FROM topics').all();
  const topicIdBySlug = new Map(topicIds.map(({ id, slug }) => [slug, id]));
  insertMany(database, 'lessons', ['topic_id', 'slug', 'title', 'summary', 'content', 'duration', 'sort_order'],
    lessonRows.map((row) => [topicIdBySlug.get(row[0]), ...row.slice(2)]));

  insertMany(database, 'algorithms', ['slug', 'title', 'category', 'summary', 'how_it_works', 'example', 'color'], algorithms);
  insertMany(database, 'python_tutorials', ['slug', 'title', 'category', 'summary', 'code', 'sort_order'],
    tutorials.map((tutorial, index) => [...tutorial, index + 1]));
  insertMany(database, 'quiz_questions', ['prompt', 'options', 'correct_index', 'explanation', 'topic'],
    questions.map(([prompt, options, correctIndex, explanation, topic]) => [prompt, JSON.stringify(options), correctIndex, explanation, topic]));
}
