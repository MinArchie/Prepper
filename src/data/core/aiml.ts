import type { CoreTopic } from './types';

export const AIML: CoreTopic = {
  id: 'ai-ml',
  name: 'GenAI & Machine Learning',
  glyph: '🤖',
  oneLiner: 'Metrics, over/underfitting, boosting, and LLM vocabulary.',
  estMinutes: 45,
  priority: 4,
  why: 'On their list, and it overlaps directly with defending an ML project. The metrics section in particular is what turns "98% accuracy" from a liability into a strength.',
  sections: [
    {
      id: 'metrics',
      title: 'Metrics — and defending an accuracy number',
      body: `> **Read this section before any interview where you'll mention an accuracy figure.** "98% accuracy" invites exactly one follow-up, and having the answer ready turns the weakest part of an ML project pitch into the strongest.

### The confusion matrix

|  | Predicted positive | Predicted negative |
| --- | --- | --- |
| **Actually positive** | True Positive (TP) | False Negative (FN) — *missed it* |
| **Actually negative** | False Positive (FP) — *false alarm* | True Negative (TN) |

### The four numbers

**Accuracy** = (TP + TN) / everything — *how often am I right?*

**Precision** = TP / (TP + FP) — *of the things I flagged, how many really were?* Punishes false alarms.

**Recall** (sensitivity) = TP / (TP + FN) — *of the things that really were, how many did I catch?* Punishes misses.

**F1** = harmonic mean of precision and recall. One number when you need a single score and care about both. *Harmonic*, not arithmetic — so it's dragged down hard if either is poor, which is the point.

Mnemonic: **P**recision = of my **P**redictions. **R**ecall = of the **R**eal ones.

### Why accuracy alone is a trap

If 99% of your samples are benign, a model that outputs "benign" for **everything** scores 99% accuracy while catching zero malware. It is useless and it beats your number.

**This is the follow-up you will get.** The answer that lands:

> "Accuracy alone would be misleading if the classes were imbalanced, so I also looked at precision and recall. In this problem a false negative — missing actual malware — is much more costly than a false positive, so I'd rather optimise recall and accept some false alarms. I'd also report the confusion matrix rather than a single number."

Know your **class balance**. If you don't know it, say you'd check it — that's still a good answer. Never defend a bare accuracy figure.

### The precision/recall tradeoff

They move in opposite directions as you shift the decision threshold. Lower the threshold and you flag more things: recall rises, precision falls.

- **Recall matters more** — medical screening, fraud, malware detection. Missing a real case is expensive.
- **Precision matters more** — spam filters, recommendations. A false alarm annoys the user.

**ROC-AUC** measures ranking quality across all thresholds. On heavily imbalanced data, **PR-AUC** (precision-recall) is more informative — a good detail to have.

### Regression metrics

**MAE** — mean absolute error, in the original units, robust to outliers.
**RMSE** — penalises large errors more (squares them).
**R²** — fraction of variance explained; 1.0 is perfect.`,
    },
    {
      id: 'fundamentals',
      title: 'Fundamentals',
      body: `### The three learning types

**Supervised** — labelled data. Classification (discrete labels) and regression (continuous values). Nearly everything in practice.

**Unsupervised** — no labels; find structure. Clustering (k-means), dimensionality reduction (PCA), anomaly detection.

**Reinforcement** — an agent acts in an environment and learns from rewards. Games, robotics, and RLHF for aligning language models.

### Overfitting vs underfitting

**Overfitting** — the model memorised the training data, including its noise. Training accuracy high, test accuracy poor. **High variance.**

**Underfitting** — the model is too simple to capture the pattern. Both training and test accuracy poor. **High bias.**

The diagnostic to state: **compare training and validation scores.** A big gap means overfitting; both low means underfitting.

**Fixes for overfitting:** more data, fewer features, regularisation (L1/L2), dropout, early stopping, cross-validation, simpler model.
**Fixes for underfitting:** more features, a more complex model, train longer, less regularisation.

### Bias-variance tradeoff

**Bias** — error from wrong assumptions; the model is too simple. **Variance** — error from sensitivity to the particular training sample; too complex.

Reducing one typically increases the other. The goal is the sweet spot with the lowest total error.

### Train / validation / test

- **Train** — fit the model.
- **Validation** — tune hyperparameters, choose between models.
- **Test** — touched **once**, at the very end, for an honest estimate.

If you tune against the test set, your reported number is optimistic and you've effectively overfit to it. Being able to say that shows methodological care.

**k-fold cross-validation** — split into k parts, train on k−1 and validate on the remainder, rotate, average. Uses data more efficiently and gives a more stable estimate than one split.

### L1 vs L2 regularisation

**L1 (Lasso)** — penalises absolute weights; drives some to exactly zero, so it performs **feature selection**.
**L2 (Ridge)** — penalises squared weights; shrinks all toward zero but rarely to zero.

### Data leakage

When information from outside the training set sneaks in — e.g. scaling using statistics computed over the whole dataset before splitting, or a feature that encodes the answer. Produces great validation scores and a model that fails in production. Worth naming; it signals real experience.`,
    },
    {
      id: 'trees-boosting',
      title: 'Trees, boosting & interpretability',
      body: `Relevant if your project used any tree-based or boosting model — and the interpretability angle is a genuinely strong thing to be able to discuss.

### Decision trees

Split the data repeatedly on the feature that best separates the classes, measured by **Gini impurity** or **entropy / information gain**.

Interpretable and need no feature scaling, but a single deep tree **overfits badly** — it can memorise the training set exactly. That weakness is what ensembles fix.

### Bagging vs boosting

The key comparison.

| | Bagging | Boosting |
| --- | --- | --- |
| Training | Parallel, independent models | Sequential; each corrects the last |
| Data | Random samples with replacement | Reweights toward previous errors |
| Reduces | **Variance** | **Bias** |
| Example | Random Forest | AdaBoost, Gradient Boosting, XGBoost |

**Random Forest** — many trees on random samples *and* random feature subsets, then vote. The feature randomness is what decorrelates the trees; without it they'd all pick the same dominant split.

**Gradient Boosting** — each new tree is fit to the *residual errors* of the ensemble so far. Usually more accurate than a forest, but slower to train and more sensitive to hyperparameters.

### Explainable Boosting Machines

If your project used an EBM, this is what to say.

An EBM is a **Generalised Additive Model** trained with boosting. Instead of one model mixing all features together, it learns a separate shape function for each feature and adds them:

\`\`\`
prediction = intercept + f₁(feature₁) + f₂(feature₂) + ... (+ pairwise terms)
\`\`\`

**Why that matters:** because the contributions are additive, you can plot exactly how each feature affects the prediction, and read off precisely why any single case was classified the way it was. It's **interpretable by construction** — not explained after the fact.

The tradeoff to name: it can't freely model arbitrary high-order interactions between many features the way a deep neural network can (EBMs typically allow pairwise terms). In exchange you get accuracy usually competitive with boosted trees, plus genuine transparency.

**Why that's the right choice for malware analysis:** a security analyst has to *act* on the output. "This binary is malicious, and here are the three features that drove that call" is actionable; a black-box score is not. Framing it as a deliberate accuracy-vs-explainability decision is much stronger than "I used EBM because it was accurate."

### Feature importance

- **Built-in (trees)** — how much each feature reduced impurity. Fast, but biased toward high-cardinality features.
- **Permutation importance** — shuffle one feature and measure the performance drop. Slower, more trustworthy.
- **SHAP** — game-theoretic per-prediction attributions. The standard for explaining individual predictions in a black-box model.

If asked "how do you know which features mattered?", naming permutation importance or SHAP is a strong answer.`,
    },
    {
      id: 'genai',
      title: 'Generative AI & LLMs',
      body: `### Transformers, briefly

The architecture behind modern language models. The core idea is **self-attention**: for each token, the model computes how much every other token in the context matters to it, and mixes them accordingly.

Why it displaced RNNs: attention processes the whole sequence **in parallel** rather than one step at a time, and it handles long-range dependencies without information having to survive a long chain of updates.

Cost: attention is **O(n²)** in sequence length — every token attends to every other. That's why context windows were historically limited and why long contexts are expensive.

### Vocabulary you should be able to define

**Token** — a chunk of text, roughly ¾ of a word in English. Models read and bill in tokens.

**Embedding** — a vector representing meaning, where similar meanings sit close together. The basis of semantic search.

**Context window** — how many tokens the model can consider at once. Anything outside it simply doesn't exist to the model.

**Temperature** — randomness in sampling. 0 is near-deterministic (use for extraction, classification); higher is more varied (use for creative drafting).

**Hallucination** — fluent, confident output that is factually wrong. It happens because the model is optimising for plausible next tokens, not truth. Mitigate by grounding it in retrieved sources and by not asking for facts it has no access to.

**Parameters** — the learned weights. More generally means more capable, at more cost.

### Fine-tuning vs prompting vs RAG

The most likely GenAI interview question. Know when to reach for each.

| Approach | Use when | Cost |
| --- | --- | --- |
| **Prompt engineering** | Behaviour change, format, tone | Free, instant |
| **RAG** | The model needs *your* data or current facts | Moderate — needs a vector store |
| **Fine-tuning** | You need a consistent style/format the prompt can't reach | High — data, compute, retraining |

**The rule:** *fine-tuning teaches form; RAG supplies facts.* If the model is missing knowledge, fine-tuning is the wrong tool — you want RAG.

### RAG

**Retrieval-Augmented Generation.**

\`\`\`mermaid
flowchart LR
    Q[User question] --> E[Embed the query]
    E --> V[(Vector database)]
    V --> C[Top-k relevant chunks]
    C --> P[Prompt: context + question]
    P --> L[LLM]
    L --> A[Grounded answer]
\`\`\`

Documents are chunked, embedded, and stored in a vector database. At query time you embed the question, retrieve the most similar chunks by cosine similarity, and paste them into the prompt as context.

**Why it's used:** current and private data without retraining, citable sources, and far fewer hallucinations because the model is answering *from provided text* rather than memory.

**Where it goes wrong:** bad chunking splits an answer in half; retrieval returns something plausible but irrelevant; the context window overflows. Naming a failure mode shows you've actually thought about it rather than read a diagram.

### Other terms

**Supervised fine-tuning → RLHF** — the two-stage process that turns a raw pretrained model into an assistant that follows instructions.

**Zero-shot / few-shot** — no examples in the prompt, versus a handful to demonstrate the pattern.

**Chain of thought** — asking the model to reason step by step, which improves multi-step accuracy.

**Vector database** — stores embeddings and does fast approximate nearest-neighbour search. Pinecone, Weaviate, pgvector, FAISS.`,
    },
  ],
  rapidFire: [
    { q: 'Define precision and recall.', a: 'Precision = TP/(TP+FP) — of what I flagged, how much was real. Recall = TP/(TP+FN) — of what was real, how much did I catch.' },
    { q: 'Why can 99% accuracy be worthless?', a: 'On imbalanced data, always predicting the majority class scores 99% while catching none of the minority. Report precision, recall and the confusion matrix instead.' },
    { q: 'What is F1 and why harmonic mean?', a: 'The harmonic mean of precision and recall. Harmonic because it is dragged down hard if either one is poor, unlike an average.' },
    { q: 'When does recall matter more than precision?', a: 'When a miss is costlier than a false alarm — medical screening, fraud, malware detection.' },
    { q: 'Overfitting vs underfitting — how do you diagnose it?', a: 'Compare training and validation scores. Big gap = overfitting (high variance). Both poor = underfitting (high bias).' },
    { q: 'Name four fixes for overfitting.', a: 'More data, regularisation, early stopping, dropout, fewer features, a simpler model, cross-validation.' },
    { q: 'What is the bias-variance tradeoff?', a: 'Bias is error from an over-simple model; variance is error from over-sensitivity to the training sample. Reducing one usually raises the other.' },
    { q: 'Why must the test set be touched only once?', a: 'Tuning against it leaks information, so the reported score becomes optimistic — you have effectively overfit to the test set.' },
    { q: 'What is k-fold cross-validation?', a: 'Split into k parts, train on k−1 and validate on the rest, rotate, average. More stable and data-efficient than one split.' },
    { q: 'L1 vs L2 regularisation?', a: 'L1 (Lasso) penalises absolute weights and drives some to exactly zero, doing feature selection. L2 (Ridge) penalises squared weights and shrinks all toward zero.' },
    { q: 'What is data leakage?', a: 'Information from outside the training set influencing training — e.g. scaling before splitting. Great validation scores, model fails in production.' },
    { q: 'Bagging vs boosting?', a: 'Bagging trains models in parallel on random samples and reduces variance (Random Forest). Boosting trains sequentially, each correcting the last, and reduces bias (XGBoost).' },
    { q: 'Why does Random Forest use random feature subsets?', a: 'To decorrelate the trees. Without it, every tree would pick the same dominant split and the ensemble would add little.' },
    { q: 'What is an Explainable Boosting Machine?', a: 'A Generalised Additive Model trained with boosting — it learns a separate shape function per feature and adds them, so each feature’s contribution is directly readable.' },
    { q: 'Why choose an EBM over a neural network?', a: 'Interpretability by construction. Comparable accuracy to boosted trees, but you can show exactly why a given case was classified as it was — which matters when a human must act on the output.' },
    { q: 'How do you find which features mattered?', a: 'Permutation importance (shuffle a feature, measure the drop) or SHAP values for per-prediction attribution. Built-in tree importance is fast but biased toward high-cardinality features.' },
    { q: 'What is self-attention and why did it beat RNNs?', a: 'Each token weighs every other token in the context. It processes the sequence in parallel and handles long-range dependencies without a long chain of updates.' },
    { q: 'What is the complexity of attention?', a: 'O(n²) in sequence length — every token attends to every other. That is why long context windows are expensive.' },
    { q: 'Fine-tuning vs RAG — how do you choose?', a: 'Fine-tuning teaches form (style, format). RAG supplies facts. If the model lacks knowledge, use RAG.' },
    { q: 'Explain RAG in one sentence.', a: 'Embed the query, retrieve the most similar document chunks from a vector store, and put them in the prompt so the model answers from provided text rather than memory.' },
    { q: 'Name two ways RAG fails.', a: 'Bad chunking splits an answer across chunks; retrieval returns plausible but irrelevant context; the context window overflows.' },
    { q: 'What is temperature?', a: 'Sampling randomness. Near 0 is deterministic — good for extraction and classification. Higher is more varied — good for creative drafting.' },
    { q: 'Why do LLMs hallucinate?', a: 'They optimise for plausible next tokens, not truth. Ground them with retrieved sources rather than asking for facts they have no access to.' },
    { q: 'What is an embedding?', a: 'A vector representing meaning, positioned so semantically similar items are close together — the basis of semantic search and RAG retrieval.' },
  ],
};
