# AI engineering | From working code to deployed AI

**Level** Intermediate to advanced · **Format** Self-paced · **Outcome** A deployed support assistant, a reproducible evaluation report and a video walkthrough.

Build one project throughout the plan. The assistant routes incoming support tickets, finds relevant help articles and drafts answers with citations for human review. Use public documentation and synthetic tickets. Keep the scope small enough to inspect every failure yourself.

## Choose your starting point

Try these tasks before opening a tutorial. Skip any review you can demonstrate independently.

- [ ] Read a CSV in Python, inspect missing values and remove duplicates with pandas.
- [ ] Write a SQL query that counts tickets by category and joins them to a category table.
- [ ] Build a JSON API endpoint, test an invalid request and commit the code with Git.
- [ ] Explain why a model can score well on training data and fail on new examples.

Review only the gaps using [Harvard CS50P](https://cs50.harvard.edu/python/) and [Google ML prerequisites](https://developers.google.com/machine-learning/crash-course/prereqs-and-prework). If all four feel familiar, start with the baseline. If you already have a trained classifier, use the exit criteria below to decide where to resume.

## Part I — Intermediate

### 1. Define the problem and prepare the data

Choose one product and collect 15–20 public help articles. Write 100 varied sample tickets across five categories. Include ambiguous requests and paraphrases. Record the expected route and supporting article for each ticket. Keep a separate group of questions the articles cannot answer.

Group related paraphrases before splitting into training, validation and test sets. Reserve the test set for final comparison. Fit text preprocessing on training data alone.

**Move on when** a script recreates the split and checks that no group appears in two sets. Document class counts and explain why this small synthetic sample cannot establish real-world accuracy.

### 2. Train and evaluate a ticket classifier

Compare a majority-class prediction with TF-IDF plus logistic regression in scikit-learn. Review precision, recall and macro F1. Use a confusion matrix to find categories the model mixes up. Review five errors and make one change based on validation results.

**Move on when** you can reproduce both scores, explain the main error pattern and justify which model to use. If the simpler approach wins, keep it.

Study [Google's Rules of ML](https://developers.google.com/machine-learning/guides/rules-of-ml) and [scikit-learn on data leakage](https://scikit-learn.org/stable/common_pitfalls.html).

### 3. Understand neural networks and transformers

Train a small PyTorch network on a practice dataset. Trace one batch through the forward pass, loss calculation, gradients and weight update. Plot training and validation loss. Save and reload the model.

Then use a pretrained sentence encoder to represent tickets as vectors. Train a classifier on those vectors and compare it with the earlier text model using the same split. Review dot products and cosine similarity while inspecting the nearest tickets.

**Move on when** you can explain one prediction that changed, compare inference time and decide whether embeddings help enough to justify their cost.

Study [PyTorch Learn the Basics](https://docs.pytorch.org/tutorials/beginner/basics/intro.html) and the [Hugging Face LLM Course](https://huggingface.co/learn/llm-course/chapter1/1).

### 4. Build a document-grounded assistant

Start with keyword search, then compare embedding search using FAISS. Split articles by heading and preserve article IDs. Retrieve three passages per question. Ask an LLM to return a draft, cited passage IDs and a flag for human review. Reject unknown citation IDs.

Measure how often the correct article appears in the top three results. Read the answers to check whether the cited text actually supports each claim. Test questions with no supporting article.

**Intermediate checkpoint** Demonstrate a correctly routed ticket, a cited answer and an unsupported question sent for review. Show the retrieval results separately from the generated answer so you can identify where failures occur.

## Part II — Advanced

### 5. Build an evaluation suite

Create a versioned set of normal, ambiguous, conflicting and unanswerable questions. Include documents containing misleading instructions. Define expected behavior for each case before running experiments. Keep development examples separate from a fresh final assessment.

| Measure | How to calculate it |
|---|---|
| Routing macro F1 | Average the per-category F1 scores |
| Retrieval hit rate at 3 | Fraction of answerable queries with a relevant article in the first three results |
| Citation support | Fraction of factual claims supported by their cited passages |
| Correct abstention | Fraction of unanswerable questions escalated without an invented answer |
| Response time | Report median and 95th percentile under a stated workload |
| Cost per ticket | Divide measured inference and retrieval costs by tickets processed |

Compare keyword, vector and hybrid search. Try reranking only after examining retrieval failures. Change one variable per experiment and report counts alongside percentages. Use human review to check automated scoring.

**Move on when** you have a reproducible comparison table, a documented release threshold for each important metric and examples of regressions caught by the suite.

Study [OpenAI's evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/).

### 6. Add controlled automation

Implement a fixed workflow that classifies, retrieves, drafts and requests approval. Compare it with a tool-calling agent on tickets that require multiple lookups. Give the agent read-only access to a mock order database. Require explicit approval before a simulated update.

Set timeouts, retry limits and a maximum number of tool calls. Test duplicate requests, unavailable tools, unauthorized records and instructions embedded in retrieved documents.

**Move on when** logs show how each decision was made, retries cannot duplicate updates and all unauthorized actions in the test suite are blocked. Keep the agent only if it improves task completion enough to justify added cost and latency.

### 7. Deploy and operate the system

Package the API with FastAPI and Docker. Use PostgreSQL for ticket metadata. Deploy to one cloud provider. Keep credentials outside the repository, authenticate requests and redact sensitive fields in logs.

Automate tests and evaluation checks before releases. Version the model, prompt and document index together. Track latency, errors, cost and escalation rate. Simulate a model outage and practice rolling back a release.

**Move on when** a clean environment can run the application from the README, a failed evaluation blocks a release and you can demonstrate recovery from an outage.

### 8. Investigate one advanced improvement

Choose the largest remaining measured problem. If routing errors dominate, collect more representative labels and compare fine-tuning a small encoder against frozen embeddings. If latency dominates, profile each stage and test caching or batching. If grounding fails, inspect retrieval and citation errors separately.

Write down your hypothesis, baseline, success criteria and cost budget. Evaluate the selected change on fresh held-out examples. Explain the uncertainty in the result and whether you would ship it.

**Advanced checkpoint** Present the architecture, benchmark results, failure analysis, recovery procedure and one decision to accept or reject a change based on evidence.

## Portfolio and video deliverable

Publish one repository with a setup guide, synthetic sample data, architecture diagram, tests, evaluation report and a recorded demo. Clearly label simulated actions and synthetic results.

Use the same project for one 10-minute video titled **From Python to Production AI**.

| Time | What to show |
|---|---|
| 0:00–0:45 | Open with one ticket and the final cited answer |
| 0:45–2:00 | Show the skills check, dataset and baseline |
| 2:00–3:30 | Visualize embeddings and compare routing errors |
| 3:30–5:00 | Follow a question through retrieval, generation and citations |
| 5:00–6:30 | Diagnose a wrong answer using the evaluation report |
| 6:30–8:00 | Show a tool call, an approval and a blocked action |
| 8:00–9:15 | Demonstrate deployment, monitoring and recovery |
| 9:15–10:00 | Explain one engineering trade-off and show the portfolio |

**First task** Pick a product you know, save three help articles and write ten sample tickets. Manually match each ticket to a category and article before expanding the dataset.

