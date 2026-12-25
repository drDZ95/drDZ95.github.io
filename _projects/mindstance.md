---
layout: project
title: Mindstance
description: A computational framework for adaptive philosophical profiling and the exploration of consciousness.
category: independent
discipline: Philosophy of Mind
status: In development
started: 12/2026
period: 2026–present
role: Project initiator
methods: Conceptual analysis · Philosophical mapping · Computational modelling
version: "0 · Public preview"
documentation: true

sections:
  concept:
    title: Mapping consciousness
    body: |
      Mindstance is a computational framework designed to investigate how individuals conceptualise consciousness, its ontological status, its relationship to reality, and the principles through which it may be explained.

      The project approaches philosophical profiling as a problem of structured inference from explicitly expressed conceptual commitments. Rather than assigning individuals to mutually exclusive philosophical categories, Mindstance represents philosophical positions as configurations of partially overlapping propositions.

      Its primary objective is to identify the philosophical commitments supported by an individual's responses, distinguish them from competing interpretations, and characterise the limits of the available evidence.

      The framework is designed to accommodate philosophical plurality, hybrid positions, interpretative ambiguity, incomplete commitments, and epistemic uncertainty.

      ### Philosophical foundations

      The taxonomy draws on the [Consciousness Atlas](https://www.consciousnessatlas.com/) and on academic literature in philosophy of mind, particularly the [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/).

      An additional taxonomic reference is Robert Lawrence Kuhn's [A Landscape of Consciousness: Toward a Taxonomy of Explanations and Implications](https://doi.org/10.1016/j.pbiomolbio.2023.12.003).

      These resources inform the identification and conceptual definition of philosophical positions. Mindstance subsequently operationalises these positions through its own question bank, compatibility matrices, evidence aggregation rules, and attribution criteria.

      The operational taxonomy should therefore not be interpreted as a direct reproduction of any existing philosophical classification.

      ### Methodological principles

      The development of Mindstance is guided by the following principles:

      - **Philosophical neutrality:** no theoretical position is treated as intrinsically superior.
      - **Conceptual specificity:** philosophical attributions require evidence supporting their defining commitments.
      - **Adaptivity:** question selection responds to the conceptual information already obtained.
      - **Plurality:** compatible philosophical positions may coexist.
      - **Epistemic restraint:** the specificity of an attribution must not exceed the available evidence.
      - **Interpretative transparency:** results remain traceable to individual responses and explicit inference rules.
      - **Argumentative symmetry:** philosophical positions are accompanied by relevant counterarguments and competing perspectives.
      - **Fallibilism:** insufficient evidence and unresolved conceptual commitments are legitimate outcomes.
      - **Reproducibility:** identical responses under identical model configurations generate identical computational results.

      ### Version history

      **Version 0 — 25 December 2026**

      Initial public release and implementation of the computational architecture.

      - Definition of 29 philosophical standpoints.
      - Construction of a structured bank of 53 questions.
      - Implementation of philosophical compatibility matrices.
      - Development of the adaptive question-selection algorithm.
      - Implementation of evidence aggregation and attribution rules.
      - Construction of a philosophical knowledge base.
      - Development of the ontological position map.
      - Implementation of the report generator and web interface.
      - Completion of initial automated computational tests.

      Version 0 represents a functional public prototype. Its philosophical operationalisations, question formulations, numerical weights, and interpretative thresholds remain provisional.

  methods:
    title: Conceptual architecture
    body: |
      ### 1. Computational architecture

      Mindstance is implemented as a modular, deterministic, client-side inference system.

      Its architecture consists of five principal components:

      - A structured philosophical inference database.
      - An adaptive question-selection engine.
      - A philosophical outcome engine.
      - A geometric position-map engine.
      - A philosophical report generator.

      These components operate sequentially while maintaining a separation between philosophical data, computational inference, educational content, and visual presentation.

      The principal computational workflow is:

      `Question bank → Adaptive selection → Response history → Evidence aggregation → Philosophical attribution → Geometric projection → Report generation`

      The system does not employ machine learning, large language models, Bayesian parameter estimation, item response theory, or probabilistic personality classification during questionnaire administration.

      Its behaviour is determined by explicit matrices, logical conditions, numerical coefficients, and deterministic selection rules.

      ### 2. Philosophical taxonomy

      The current taxonomy encompasses 29 philosophical standpoints distributed across three conceptual domains.

      **Ontological standpoints — 14 positions**

      | ID | Standpoint |
      | --- | --- |
      | O01 | Reductive Physicalism |
      | O02 | Non-Reductive Physicalism |
      | O03 | Eliminative Materialism |
      | O04 | Subjective Idealism |
      | O05 | Objective Idealism |
      | O06 | Neutral Monism |
      | O07 | Dual-Aspect Monism |
      | O08 | Russellian Monism |
      | O09 | Substance Dualism |
      | O10 | Property Dualism |
      | O11 | Panpsychism |
      | O12 | Panprotopsychism |
      | O13 | Cosmopsychism |
      | O14 | Ontological Pluralism |

      **Explanatory standpoints — 8 positions**

      | ID | Standpoint |
      | --- | --- |
      | E01 | Identity Theory |
      | E02 | Weak Emergentism |
      | E03 | Strong Emergentism |
      | E04 | Functionalism |
      | E05 | Computationalism |
      | E06 | Representationalism |
      | E07 | Biological Naturalism |
      | E08 | Enactivism |

      **Complementary standpoints — 7 positions**

      | ID | Standpoint |
      | --- | --- |
      | C01 | Interactionism |
      | C02 | Epiphenomenalism |
      | C03 | Psychophysical Parallelism |
      | C04 | Illusionism |
      | C05 | Phenomenal Realism |
      | C06 | Mysterianism |
      | C07 | Metaphysical Agnosticism |

      These domains represent different kinds of philosophical commitments rather than mutually exclusive classifications.

      Not all 29 positions are eligible for specific attribution in Version 0. Objective Idealism, Panprotopsychism, Cosmopsychism, and Mysterianism are designated as exploratory positions, owing to the limited discriminatory specificity of their current question sets.

      ### 3. Question-bank architecture

      The question bank consists of 53 propositions divided into three functional categories.

      | Question category | Available items | Maximum administered |
      | --- | ---: | ---: |
      | Orientation | 5 | 5 |
      | Specification | 38 | 10 |
      | Verification | 10 | 5 |
      | Total | 53 | 20 |

      Each question is represented by a structured data object containing:

      - A unique question identifier.
      - Its textual proposition.
      - Its functional assessment phase.
      - Its conceptual cluster.
      - An academic reference.
      - Its philosophical compatibility coefficients.
      - The conceptual evidence groups to which it contributes.
      - An explicit rationale for its directional associations.

      The assessment history is represented as an ordered sequence:

      `H(t) = [(q₁, r₁, p₁), ..., (qₜ, rₜ, pₜ)]`

      where:

      - `qᵢ` denotes the question identifier.
      - `rᵢ` denotes the recorded response.
      - `pᵢ` denotes the assessment phase.
      - `t` denotes the number of administered questions.

      The maximum length of the history is 20.

      Previously administered questions cannot be presented again within the same assessment history. Revising an earlier answer reconstructs the subsequent adaptive pathway.

      ### 4. Numerical response encoding

      Each response is mapped to a discrete numerical value:

      | Response | Encoded value |
      | --- | ---: |
      | Agree | +1 |
      | Disagree | −1 |
      | Not sure | 0 |

      Consequently:

      `rᵢ ∈ {−1, 0, +1}`

      Responses of +1 and −1 are considered determinate responses.

      The numerical value zero represents explicitly expressed uncertainty and does not constitute directional evidence for or against a philosophical standpoint.

      An unanswered question is distinguished internally from an administered question answered with Not sure.

      Although both contribute no determinate directional evidence, only the latter represents an explicitly recorded state of uncertainty.

      ### 5. Philosophical compatibility matrix

      The relationship between the question bank and the philosophical taxonomy is formalised through a compatibility matrix W.

      `W ∈ {−2, −1, 0, +1, +2}^(53 × 29)`

      Each matrix element `w(i,j)` represents the operational relationship between question i and philosophical standpoint j.

      | Coefficient | Interpretation |
      | --- | --- |
      | +2 | Acceptance constitutes a defining commitment. |
      | +1 | Acceptance provides indicative supporting evidence. |
      | 0 | No direct directional relationship is assigned. |
      | −1 | Rejection provides indicative supporting evidence. |
      | −2 | Rejection constitutes a defining commitment. |

      The matrix contains 1,537 elements.

      | Coefficient | Number of elements |
      | --- | ---: |
      | −2 | 43 |
      | −1 | 48 |
      | 0 | 1,371 |
      | +1 | 38 |
      | +2 | 37 |
      | Total | 1,537 |

      The resulting matrix contains 166 non-zero relationships.

      This relatively sparse structure reflects the methodological decision that not every philosophical proposition is informative with respect to every theoretical position.

      Of the 53 questions, 48 contribute direct evidence to at least one standpoint. The remaining five serve contextual or interpretative functions without directly modifying philosophical affinity.

      A zero coefficient must not be interpreted as proof of philosophical compatibility. It indicates the absence of an assigned direct directional relationship within the current model.

      ### 6. Directional evidence calculation

      The elementary directional contribution of response i to standpoint j is calculated as:

      **Equation 1 — Directional evidence**

      `e(i,j) = rᵢ × w(i,j)`

      with:

      `e(i,j) ∈ {−2, −1, 0, +1, +2}`

      Positive values indicate support for the operational commitment associated with the standpoint.

      Negative values indicate conflicting evidence.

      A value of zero indicates the absence of directional evidence.

      For example, agreement with a proposition assigned a compatibility coefficient of +2 generates a directional contribution of +2.

      Disagreement with the same proposition generates a contribution of −2.

      Conversely, disagreement with a proposition assigned a coefficient of −2 generates supporting evidence of +2.

      ### 7. Conceptual evidence grouping

      A simple summation of all directional contributions would allow repeated or conceptually overlapping propositions to disproportionately influence the results.

      Mindstance therefore aggregates evidence within conceptual groups.

      For each standpoint j, let `G(j)` denote its set of conceptual evidence groups.

      Multiple questions may operationalise the same underlying philosophical commitment and consequently belong to the same evidence group.

      Within each group g, the strongest positive and negative directional contributions are retained separately.

      **Equation 2 — Group-level supporting evidence**

      `P(j,g) = max(0, e(i,j) for i ∈ g)`

      **Equation 3 — Group-level conflicting evidence**

      `N(j,g) = max(0, −e(i,j) for i ∈ g)`

      The aggregate supporting and conflicting evidence for standpoint j is:

      **Equation 4 — Total supporting evidence**

      `P(j) = Σg P(j,g)`

      **Equation 5 — Total conflicting evidence**

      `N(j) = Σg N(j,g)`

      This procedure prevents several equivalent formulations from cumulatively inflating evidence in the same direction.

      Opposing responses within the same conceptual group are nevertheless retained. A group containing both positive and negative evidence constitutes a potential interpretative tension.

      A specific exception applies to the compound psychophysical causation item S15.3. When both corresponding individual causal-direction items have already received determinate responses, the compound item is treated as non-additive.

      ### 8. Philosophical affinity

      Philosophical affinity quantifies the relative balance between supporting and conflicting evidence associated with a standpoint.

      **Equation 6 — Philosophical affinity**

      `A(j) = P(j) / [P(j) + N(j)]`

      provided that:

      `P(j) + N(j) > 0`

      Otherwise:

      `A(j) = undefined`

      The resulting value lies within the interval:

      `A(j) ∈ [0, 1]`

      For presentation purposes:

      **Equation 7 — Displayed affinity**

      `Affinity(j) = round[100 × A(j)]`

      An affinity of 100% indicates that all aggregated directional evidence assessed for that standpoint is supportive.

      It does not indicate that every defining philosophical commitment has been confirmed.

      Affinity scores are calculated independently for each standpoint and are not normalised across the taxonomy.

      Consequently:

      `Σj A(j) ≠ 1`

      in the general case.

      The scores do not represent posterior probabilities, probabilities of philosophical truth, or estimates of the probability that an individual adheres to a particular theory.

      ### 9. Evidence coverage

      Affinity must be interpreted in conjunction with the amount of conceptual evidence assessed.

      For each standpoint j and evidence group g, the maximum potentially available evidence weight is:

      **Equation 8 — Potential group weight**

      `M(j,g) = max(abs(w(i,j)) for i ∈ g)`

      The strongest available weight among questions receiving determinate responses is:

      **Equation 9 — Observed group weight**

      `D(j,g) = max(abs(w(i,j)) for determinate responses i ∈ g)`

      Unassessed groups have an observed weight of zero.

      The observed weight of each group is capped at its model-defined potential weight.

      **Equation 10 — Evidence coverage**

      `C(j) = Σg min[D(j,g), M(j,g)] / Σg M(j,g)`

      with:

      `C(j) ∈ [0, 1]`

      If no potential evidence weight exists, coverage defaults to zero.

      The compound causal-direction item S15.3 is excluded from the construction of the potential coverage denominator, preventing it from creating an additional independent coverage criterion.

      For presentation purposes:

      `Coverage(j) = round[100 × C(j)]`

      Evidence coverage measures the proportion of operationally defined conceptual evidence assessed.

      It does not measure exhaustiveness with respect to the philosophical literature or the completeness of an individual's philosophical commitments.

      ### 10. Diagnostic anchors

      High affinity alone is insufficient for the attribution of a specific philosophical standpoint.

      Each standpoint is associated with one or more diagnostic criteria, referred to as anchors.

      An anchor consists of a proposition and an expected response, or a set of alternative proposition-response combinations.

      Let `K(j)` denote the set of required diagnostic criteria for standpoint j.

      An individual criterion is satisfied if at least one of its acceptable proposition-response combinations is confirmed.

      **Equation 11 — Anchor satisfaction**

      `Satisfied(k) = 1 if ∃ (i,a) ∈ k such that rᵢ = a`

      where a represents the expected determinate response.

      An anchor is challenged when all its alternatives have received determinate responses incompatible with their expected values.

      Otherwise, the anchor remains unresolved.

      A standpoint's complete anchor configuration is satisfied only when all its required criteria are satisfied.

      **Equation 12 — Complete anchor satisfaction**

      `G(j) = ∧ Satisfied(k), for all k ∈ K(j)`

      Diagnostic anchors prevent specific philosophical attributions from being generated solely through the rejection of competing positions.

      ### 11. Adaptive assessment procedure

      Mindstance administers questions through three sequential assessment phases.

      - Orientation.
      - Specification.
      - Verification.

      The algorithm is deterministic and operates on the response history available at each assessment step.

      **Equation 13 — Adaptive selection**

      `q(t+1) = argmax U(q,H(t))`

      where:

      - `q` represents an eligible unanswered question.
      - `H(t)` represents the current assessment history.
      - `U` represents the phase-specific heuristic utility function.

      Question selection is always subject to phase budgets, conceptual prerequisites, and eligibility constraints.

      The utility function is not an estimate of statistical information gain. It is an explicitly designed heuristic for prioritising unresolved philosophical distinctions.

      ### 12. Orientation phase

      The five orientation questions are administered in a fixed sequence.

      Their purpose is to establish preliminary indications concerning six broad ontological families:

      - Physicalism.
      - Idealism.
      - Neutral Monism.
      - Dualism.
      - Panpsychism.
      - Pluralism.

      Orientation is performed using a separate 5 × 6 routing matrix F.

      | Question | Physicalism | Idealism | Neutral Monism | Dualism | Panpsychism | Pluralism |
      | --- | ---: | ---: | ---: | ---: | ---: | ---: |
      | Q01 | +2 | −2 | −1 | −2 | 0 | −1 |
      | Q02 | −2 | +2 | −1 | 0 | 0 | 0 |
      | Q03 | −2 | −2 | +2 | −1 | 0 | −1 |
      | Q04 | −2 | −2 | −2 | +2 | 0 | +1 |
      | Q05 | 0 | 0 | 0 | 0 | +2 | 0 |

      For each ontological family f:

      **Equation 14 — Positive orientation evidence**

      `P(f) = Σi max(0, rᵢ × F(i,f))`

      **Equation 15 — Negative orientation evidence**

      `N(f) = Σi max(0, −rᵢ × F(i,f))`

      **Equation 16 — Orientation balance**

      `B(f) = [P(f) − N(f)] / [P(f) + N(f)]`

      when the denominator is greater than zero.

      Otherwise, the orientation balance is undefined.

      Defined orientation balances range from −1 to +1.

      The routing matrix is employed exclusively to guide subsequent exploration. It does not determine the final philosophical attribution and does not permanently exclude philosophical families.

      ### 13. Standpoint routing priority

      Each philosophical standpoint receives a provisional routing priority reflecting its relevance to the current assessment.

      For a standpoint associated with one ontological family, its family signal is the orientation balance of that family.

      For a standpoint associated with multiple families:

      **Equation 17 — Cross-family orientation signal**

      `b(j) = 0.55 × max[B(f)] + 0.45 × mean[B(f)]`

      Undefined family balances are treated as zero for routing purposes.

      The preliminary ontological routing priority is then:

      **Equation 18 — Ontological routing baseline**

      `p₀(j) = 0.28 + 0.72 × [b(j) + 1] / 2`

      For explanatory and complementary standpoints, the initial routing baseline is 0.70.

      Cosmopsychism uses a specific routing exception based on Q05:

      - Agreement: 0.78.
      - Disagreement: 0.37.
      - Uncertainty: 0.55.

      This exception concerns exploratory relevance only and does not directly establish an affinity with Cosmopsychism.

      The current affinity is transformed into a signed balance:

      **Equation 19 — Affinity balance**

      `a(j) = 2 × A(j) − 1`

      Undefined affinity is represented by a neutral routing balance of zero.

      **Equation 20 — Affinity-adjusted routing priority**

      `p₁(j) = p₀(j) × [0.84 + 0.16 × a(j)]`

      Additional adjustments are applied:

      - Challenged diagnostic anchors multiply routing priority by 0.56.
      - Conflicting evidence within conceptual groups establishes a routing floor of 0.44 at this adjustment stage.
      - Without affirmative evidence of a fundamental mental-physical distinction, Interactionism is multiplied by 0.60, while Epiphenomenalism and Psychophysical Parallelism are multiplied by 0.72.

      The final routing priority is bounded:

      **Equation 21 — Routing bounds**

      `p(j) = clamp(p_adjusted(j), 0.12, 1)`

      This lower bound preserves the possibility of exploring alternative theoretical interpretations.

      Routing priorities are neither prior probabilities nor final philosophical scores.

      ### 14. Conceptual novelty

      A novelty coefficient is assigned to each potential question-standpoint relationship according to the previously assessed evidence group.

      | Evidence-group state | Novelty coefficient |
      | --- | ---: |
      | Previously unassessed | 1.00 |
      | Existing opposing evidence | 0.85 |
      | One previous uncertain response | 0.62 |
      | Multiple previous uncertain responses | 0.30 |
      | Previously assessed, but stronger available coefficient | 0.42 |
      | Previously assessed through equivalent or stronger evidence | 0.12 |

      These conditions are evaluated in their implemented priority order, with opposing evidence taking precedence over ordinary assessed-group conditions.

      The novelty coefficient reduces the selection priority of questions contributing redundant conceptual information.

      For the compound causal-direction item S15.3, when both component questions already have determinate responses, its novelty coefficient is additionally multiplied by 0.15.

      ### 15. Elementary question utility

      The relevance signal of question i with respect to standpoint j is:

      **Equation 22 — Elementary relevance**

      `v(i,j) = p(j) × abs(w(i,j)) / 2 × ν(i,j)`

      where:

      - `p(j)` represents standpoint routing priority.
      - `w(i,j)` represents philosophical compatibility.
      - `ν(i,j)` represents conceptual novelty.

      Three additional components are derived from these relevance signals.

      First, the maximum and second-highest relevance values:

      `v₁(i) = highest relevance signal`

      `v₂(i) = second-highest relevance signal`

      Missing signals are assigned a value of zero.

      Second, the discriminatory component examines pairs of standpoints within the same conceptual domain whose compatibility coefficients have opposing signs.

      **Equation 23 — Discriminatory component**

      `D(i) = max[min(v(i,j), v(i,k))]`

      for pairs j and k satisfying:

      `w(i,j) × w(i,k) < 0`

      and belonging to the same conceptual domain.

      When no such pair exists, the discriminatory component is zero.

      Third, the diagnostic component identifies the strongest relevance signal among unresolved anchors that the question can address.

      **Equation 24 — Diagnostic component**

      `K(i) = max[v(i,j) for relevant unresolved anchors]`

      If no unresolved anchor is addressed, the component is zero.

      These components are combined into the direct heuristic utility function:

      **Equation 25 — Direct question utility**

      `Udirect(i) = v₁(i) + 0.12 × v₂(i) + 0.50 × D(i) + 0.30 × K(i)`

      The weighting coefficients reflect provisional methodological priorities rather than empirically estimated parameters.

      ### 16. Specification phase

      The Specification phase investigates theoretically relevant distinctions within the philosophical domains identified during Orientation.

      The algorithm evaluates the direct utility of each eligible unanswered specification question.

      Each question belongs to a conceptual cluster with a predetermined set of focal standpoints.

      Its baseline specification utility combines focused relevance with a smaller contribution from its wider conceptual domain.

      **Equation 26 — Specification utility**

      `Uspec(i) = Udirect(i, focus) + 0.08 × Udirect(i, domain)`

      The algorithm additionally applies proposition-specific procedural adjustments.

      | Condition | Utility adjustment |
      | --- | --- |
      | S09.1, emergence from nonconscious constituents | +0.40 |
      | S09.1, physicalism affirmed and reduction rejected | Additional +0.30 |
      | S09.1, fundamental consciousness affirmed | Additional −0.10 |
      | S13.2, eligible substrate clarification | Utility overridden to 0.66 |
      | S15.3, individual causal directions already assessed | ×0.35 |
      | S17.2, at least three uncertain responses | +0.22 |
      | S04.1, neutral-ground orientation already assessed without a relevant tension | ×0.45 |
      | Defined paraphrase already assessed without a relevant tension | ×0.18 |

      These adjustments implement explicit philosophical and procedural considerations.

      They do not represent statistically estimated item parameters.

      Eligibility rules prevent certain follow-up propositions from being presented without their conceptual prerequisites.

      For example, questions concerning the specific causal powers of emergent phenomena are only eligible after the corresponding emergence question has been administered without being rejected.

      Analogous prerequisite rules apply to identity, functionalist, representational, computational, biological, and mental-causation commitments.

      ### 17. Conceptual domain coverage

      The adaptive algorithm attempts to maintain coverage of all three conceptual domains during Specification.

      The default target allocation is:

      | Domain | Minimum target |
      | --- | ---: |
      | Ontology | 3 |
      | Explanation | 4 |
      | Complementary | 1 |

      Complementary commitments are limited to a maximum of two questions during this phase.

      For each domain d, the remaining coverage deficit is:

      **Equation 27 — Domain deficit**

      `δ(d) = max[0, m(d) − n(d)]`

      where:

      - `m(d)` is the minimum target for the domain.
      - `n(d)` is the number of specification questions already administered within that domain.

      A quota-based utility adjustment is calculated as:

      **Equation 28 — Domain coverage bonus**

      `Q(d) = 0.16 × δ(d)`

      The final question-selection utility becomes:

      **Equation 29 — Final specification utility**

      `Uspec_final(i) = Uspec_adjusted(i) + Q(d)`

      If the remaining question budget is insufficient to exceed the total outstanding domain deficits, eligible questions are restricted to under-covered domains.

      These quotas are target constraints subordinate to question eligibility and the overall assessment budget.

      The Specification phase terminates when:

      - Ten specification questions have been administered.
      - No eligible specification question remains.
      - All domain deficits have been resolved and the highest available utility falls below 0.24.

      ### 18. Verification phase

      The Verification phase investigates unresolved philosophical boundaries, ambiguous propositions, and potential tensions identified in the preceding assessment.

      Verification questions possess conditional activation rules.

      A verification trigger may arise from:

      - An identified interpretative tension.
      - An unanswered diagnostic criterion.
      - A distinction between potentially compatible positions.
      - The need to distinguish ontological from explanatory claims.
      - Explicitly expressed uncertainty.

      Each applicable trigger is assigned a provisional severity coefficient.

      When several activation conditions apply to the same question, the highest applicable trigger value is retained.

      **Equation 30 — Verification trigger**

      `T(i) = max(applicable trigger coefficients)`

      A verification question with no active trigger has a utility of zero.

      For an activated verification question:

      **Equation 31 — Verification utility**

      `Uver(i) = T(i) + 0.30 × Udirect(i)`

      When another verification question from the same question cluster has already been administered, its utility is multiplied by 0.65.

      The default threshold for question selection during Verification is 0.36.

      ### 19. Interpretative tension rules

      The adaptive engine maintains a separate set of contextual flags that may alter the verification pathway.

      The principal flags and their severity coefficients are:

      | Interpretative flag | Severity |
      | --- | ---: |
      | Physical-ground tension | 1.30 |
      | Ground-priority tension | 1.10 |
      | Neutral-ground and distinction tension | 1.10 |
      | Causal-novelty tension | 1.25 |
      | Reduction scope | 0.85 |
      | Reduction disambiguation | 0.95 |
      | Causal-pattern tension | 1.25 |
      | Phenomenal scope | 1.05 |
      | Functional scope | 0.95 |
      | Emergence scope | 0.72 |
      | Description versus ontology | 0.90 |
      | Knowledge-argument scope | 0.70 |

      These flags represent potentially informative conceptual distinctions.

      They do not automatically constitute logical contradictions.

      For example, endorsement of physical constitution together with rejection of reduction may concern the distinction between ontological dependence and explanatory autonomy rather than an inconsistent philosophical commitment.

      ### 20. Reactivation of specification questions

      Verification can reactivate up to two previously unused specification questions.

      Reactivation is permitted when a question addresses an explicit interpretative flag or an unresolved anchor associated with a still-relevant standpoint.

      For anchor-based reactivation, the standpoint must satisfy:

      - An unresolved overall diagnostic anchor state.
      - Affinity equal to or greater than 0.65.
      - Positive supporting evidence.
      - Routing priority equal to or greater than 0.44.
      - An unresolved diagnostic criterion addressed by the question.

      When an explicit interpretative flag is present:

      **Equation 32 — Flag-based reactivation utility**

      `Ureact(i) = 0.72 × T(i) + 0.36 × Ufocus(i)`

      For unresolved-anchor reactivation without an explicit flag:

      **Equation 33 — Anchor-based reactivation utility**

      `Ureact(i) = 0.62 × pmax(i) + 0.35 × Ufocus(i)`

      Here, `pmax(i)` is the highest routing priority among eligible standpoints whose unresolved anchors would be addressed by the question.

      Reactivated questions consume the Verification budget and do not extend the overall maximum of 20 administered questions.

      ### 21. Assessment termination

      The questionnaire terminates when:

      - The total assessment budget of 20 questions is exhausted.
      - The Verification budget of five questions is exhausted.
      - No remaining eligible verification question reaches the minimum utility threshold of 0.36.

      The resulting assessment may therefore contain fewer than 20 questions.

      In the event of equal utility values, questions are ordered deterministically using their identifiers.

      Stochastic question selection is not employed.

      ### 22. Philosophical outcome engine

      Following completion of the questionnaire, the outcome engine independently evaluates the accumulated evidence for every philosophical standpoint.

      A specific standpoint may be attributed only when its operational diagnostic criteria and evidence requirements are satisfied.

      The principal default thresholds are:

      | Parameter | Default threshold |
      | --- | ---: |
      | Minimum affinity | 0.75 |
      | Minimum evidence coverage | 0.50 |
      | Minimum positive responses | 2 |
      | Minimum positive evidence groups | 2, where available |

      The required number of positive conceptual groups is:

      **Equation 34 — Required corroboration**

      `g_required(j) = min[2, g_available(j)]`

      where `g_available(j)` is the number of conceptual evidence groups defined for the standpoint.

      The minimum number of positive individual responses remains two.

      A standpoint is classified as supported only when all of the following conditions are met:

      - Positive endorsement of a specific diagnostic anchor.
      - Satisfaction of all required diagnostic criteria.
      - Affinity equal to or greater than 0.75.
      - Evidence coverage equal to or greater than 0.50.
      - At least two positive responses.
      - Sufficient distinct positive conceptual groups.
      - Absence of conflicting constitutive evidence.
      - Absence of unresolved within-group evidential tensions.
      - Absence of relevant unresolved direct consistency tensions.
      - Absence of blocking interpretative scope conditions.
      - Eligibility for specific attribution.

      These conditions constitute a conjunctive attribution rule.

      **Equation 35 — Attribution condition**

      `Supported(j) = Eligible(j) ∧ G(j) ∧ DiagnosticEvidence(j) ∧ [A(j) ≥ 0.75] ∧ [C(j) ≥ 0.50] ∧ Corroboration(j) ∧ NoBlockingConflict(j)`

      The thresholds are provisional design parameters and have not been empirically calibrated.

      They should not be interpreted as empirically established cut-off scores.

      ### 23. Attribution states

      Philosophical positions are assigned one of six possible computational states.

      | State | Interpretation |
      | --- | --- |
      | Supported | All specific attribution requirements are satisfied. |
      | Tentative | Supporting evidence exists, but attribution requirements remain incomplete. |
      | Exploratory | The position merits exploration but is not eligible for specific attribution. |
      | Unresolved | No sufficient positive diagnostic evidence establishes the position. |
      | Challenged | Defining evidence or diagnostic anchors are contradicted. |
      | Unassessed | No determinate directional evidence is available. |

      The classification procedure evaluates diagnostic and interpretative states before permitting a supported attribution.

      The system orders philosophical standpoints lexicographically according to:

      1. Attribution state.
      2. Philosophical affinity.
      3. Evidence coverage.
      4. Number of positive responses.
      5. Standpoint identifier.

      Consequently, a position with high affinity but unresolved diagnostic requirements cannot automatically supersede a standpoint that satisfies the complete attribution criteria.

      ### 24. Internal consistency

      Internal consistency is assessed separately from philosophical affinity.

      Version 0 implements five predefined direct consistency checks.

      These examine:

      - Physical sufficiency versus the affirmation of a distinct nonphysical entity.
      - Agreement between alternative formulations of a neutral ontological ground.
      - Exclusive physical grounding versus a nonphysical and nonmental common ground.
      - Affirmation and rejection of genuinely novel fundamental mental causal powers.
      - Psychophysical parallelism versus cross-domain causal interaction.

      Each check is evaluated only when its required responses are sufficiently determinate.

      Let:

      - `T` denote the number of applicable evaluated checks.
      - `L` denote the number of unresolved direct tensions.

      **Equation 36 — Screening agreement**

      `S = (T − L) / T`

      when `T > 0`.

      Otherwise, screening agreement is undefined.

      The reported consistency state is determined as follows:

      | Condition | Consistency state |
      | --- | --- |
      | At least one unresolved direct tension | Unresolved tensions |
      | No applicable checks evaluated | Not assessable |
      | Fewer than three evaluated checks without detected tension | Limited evidence |
      | At least three evaluated checks without detected tension | No direct tension detected |

      This procedure is not a general logical consistency proof.

      An absence of detected tensions indicates only that the specific applicable checks did not identify a conflict.

      Contextual interpretative flags are not automatically included in the direct consistency calculation.

      ### 25. Determinacy and theoretical discrimination

      Determinacy concerns the extent to which the collected evidence distinguishes a philosophical standpoint from relevant alternatives.

      For two standpoints j and k belonging to the same conceptual domain, a diagnostic contrast is defined whenever their compatibility coefficients express strictly opposed constitutive commitments.

      **Equation 37 — Constitutive contrast set**

      `B(j,k) = {i : abs(w(i,j)) = 2 and w(i,j) = −w(i,k)}`

      For each relevant theoretical contrast, the engine evaluates whether the answered boundary questions favour the current standpoint, favour the alternative, provide mixed evidence, or remain untested.

      Determinacy is subsequently characterised through categorical states:

      - Specific support with tested contrasts.
      - Specific support with untested contrasts.
      - Supported attribution with boundary tension.
      - Support within the assessed dimension.
      - Tentative specific attribution.
      - Undetermined position.

      Determinacy is not currently represented by a single normalised probability or a global confidence score.

      The separate assessment of determinacy prevents the identification of an individually supported standpoint from being confused with proof of its uniqueness.

      ### 26. Multiple philosophical attributions

      Ontological, explanatory, and complementary commitments are assessed independently.

      Multiple positions may satisfy attribution criteria within or across conceptual domains.

      The engine does not impose a single compulsory philosophical label.

      When several supported positions contain directly opposed constitutive predictions, the relevant theoretical contrasts are preserved instead of presenting the positions as an established coherent hybrid.

      When no specific position satisfies attribution criteria, the system may report a preliminary ontological orientation, tentative positions for exploration, or an undetermined result.

      A respondent providing only uncertain responses is not automatically classified as a metaphysical agnostic.

      Explicit metaphysical agnosticism requires positive evidence of the corresponding philosophical commitment.

      ### 27. Ontological position map

      A separate geometric projection algorithm represents ontological commitments in a two-dimensional conceptual space.

      The horizontal axis ranges from Monism to Dualism / Pluralism.

      The vertical axis ranges from Derivative Consciousness to Fundamental Consciousness.

      Both axes employ a normalised coordinate interval:

      `x, y ∈ [−100, +100]`

      The geometric projection is calculated independently of philosophical affinity and does not modify the attribution engine or adaptive question-selection pathway.

      The map represents operational directional commitments rather than a comprehensive geometric classification of philosophical theories.

      ### 28. Geometric directional matrix

      Geometric projection employs a dedicated response-specific directional matrix.

      For each question i, axis a, and possible response r, a directional coefficient is assigned:

      **Equation 38 — Geometric directional coefficient**

      `d(i,a,r) ∈ {−2, −1, 0, +1, +2}`

      Unlike the philosophical compatibility matrix, geometric response coefficients are explicitly defined for each answer option.

      Agreement and disagreement are therefore not required to produce symmetrical directional contributions.

      A question may provide directional evidence when affirmed while its rejection contributes no directional evidence.

      All uncertain responses receive a geometric coefficient of zero.

      Of the 53 questions, 17 contribute directional evidence to at least one geometric axis.

      The remaining 36 questions receive zero directional coefficients on both axes.

      ### 29. Geometric evidence aggregation

      Directional contributions are aggregated within axis-specific conceptual evidence groups using the strongest observed contribution in each direction.

      For axis a and evidence group g:

      **Equation 39 — Positive directional evidence**

      `P(a,g) = max[0, d(i,a,rᵢ) for i ∈ g]`

      **Equation 40 — Negative directional evidence**

      `N(a,g) = max[0, −d(i,a,rᵢ) for i ∈ g]`

      Total directional evidence is:

      `P(a) = Σg P(a,g)`

      `N(a) = Σg N(a,g)`

      The geometric coordinate is derived from the normalised directional balance.

      **Equation 41 — Axis coordinate**

      `z(a) = round{100 × [P(a) − N(a)] / [P(a) + N(a)]}`

      provided that sufficient directional evidence is available.

      The resulting position vector is:

      **Equation 42 — Ontological position**

      `Z = [x, y]`

      where x represents the ontological structure coordinate and y represents the fundamental-derivative consciousness coordinate.

      Equal opposing directional contributions can place an individual near the centre of an axis. Such a position does not necessarily represent a philosophically neutral or intermediate doctrine.

      ### 30. Geometric evidence coverage

      For each geometric evidence group, the maximum potentially available directional weight is:

      **Equation 43 — Potential geometric weight**

      `M(a,g) = max[abs(d(i,a,r))]`

      across its questions and response options.

      The maximum observed directional weight is:

      **Equation 44 — Observed geometric weight**

      `D(a,g) = max[abs(d(i,a,rᵢ))]`

      Axis-specific geometric coverage is then:

      **Equation 45 — Geometric coverage**

      `C(a) = Σg D(a,g) / Σg M(a,g)`

      The maximum available conceptual weights in Version 0 are:

      | Geometric axis | Maximum available weight |
      | --- | ---: |
      | Ontological structure | 6 |
      | Ontological status of consciousness | 4 |

      The map is generated only if both axes satisfy the following requirements:

      - At least one assessed directional evidence group.
      - Geometric coverage equal to or greater than 0.15.
      - Non-zero total directional evidence.

      When either axis fails these criteria, no position is plotted.

      ### 31. Directional opposition

      Opposing directional evidence is assessed independently for each geometric axis.

      **Equation 46 — Opposition index**

      `B(a) = 2 × min[P(a), N(a)] / [P(a) + N(a)]`

      when directional evidence exists.

      The opposition index ranges from zero to one.

      - Zero indicates exclusively unidirectional evidence.
      - One indicates equal positive and negative directional evidence.

      Directional opposition is not automatically classified as philosophical inconsistency.

      It may reflect overlapping conceptual commitments, ambiguous responses, or a genuine unresolved tension.

      ### 32. Interpretative uncertainty

      The uncertainty surrounding a geometric position is estimated from the combination of directional coverage and opposing directional evidence.

      A supplementary direct-tension floor is introduced when an unresolved direct consistency check involves actual opposing directional contributions on the relevant axis.

      The tension floor is defined as:

      `T(a) = 0.50 if a relevant direct tension exists; otherwise 0`

      The effective axis ambiguity is:

      **Equation 47 — Effective axis ambiguity**

      `J(a) = max[B(a), T(a)]`

      Axis-specific interpretative uncertainty is then:

      **Equation 48 — Interpretative uncertainty**

      `U(a) = 1 − C(a) × [1 − J(a)]`

      with:

      `U(a) ∈ [0, 1]`

      Lower coverage and greater opposition increase interpretative uncertainty.

      The uncertainty associated with the complete two-dimensional position is determined conservatively by the less resolved axis.

      **Equation 49 — Total map uncertainty**

      `Umap = max[U(x), U(y)]`

      This index is a heuristic representation of interpretative uncertainty. It is not a statistical measure of estimation error.

      ### 33. Visual uncertainty representation

      The user's geometric position is represented by a point surrounded by a circular, radially faded region.

      The radius of this region is determined through linear interpolation between predefined visual bounds.

      **Equation 50 — Uncertainty-region radius**

      `R = round[Rmin + (Rmax − Rmin) × Umap]`

      In Version 0:

      `Rmin = 9`

      `Rmax = 43`

      Consequently:

      `R = round[9 + 34 × Umap]`

      The radius is expressed in SVG coordinate units.

      The circular region is intentionally isotropic and represents the maximum of the two axis-specific uncertainty estimates.

      Its dimensions do not constitute a statistical confidence interval, credible interval, standard error, or probability distribution.

      The graphical point remains constant in size, while the surrounding region reflects the heuristic uncertainty estimate.

      ### 34. Philosophical knowledge base

      The philosophical inference database is complemented by an independent educational knowledge base.

      Version 0 contains:

      - 29 philosophical standpoint descriptions.
      - 23 thought experiments and pedagogical scenarios.
      - 33 registered academic and philosophical sources.
      - Supporting arguments and counterarguments.
      - Conceptually relevant philosophers.
      - Related and competing philosophical positions.
      - Open philosophical problems.

      Individual records contain explicit associations with philosophical standpoints, response identifiers, and bibliographic sources.

      The knowledge base does not modify philosophical affinity or attribution scores.

      Its purpose is to contextualise the computational results within the philosophical literature.

      ### 35. Report-generation algorithm

      The report generator converts the structured output of the outcome engine into an educational philosophical profile.

      Supported standpoints are prioritised when selecting the educational focus.

      Tentative and exploratory standpoints may also be included, but are explicitly distinguished from supported philosophical attributions.

      The default educational selection includes:

      - Up to four focal philosophical standpoints.
      - Up to five philosophers.
      - Up to three thought experiments.
      - Up to four principal counterarguments.
      - Up to eight selected academic references.

      Educational materials are associated with predefined question and standpoint identifiers.

      Their relevance is evaluated using the actual recorded responses.

      For a question associated with educational material, the contextual relevance weight is:

      | Response relationship | Contextual weight |
      | --- | ---: |
      | Supporting evidence | 4 + absolute evidence weight |
      | Conflicting evidence | 3 |
      | Explicit uncertainty | 2 |
      | Other recorded response | 1 |

      A contextual response involved in a flagged issue receives an additional weight of 3.

      **Equation 51 — Contextual relevance**

      `Rcontext(i) = ResponseWeight(i) + 3 × Flagged(i)`

      where `Flagged(i)` is one when the response is associated with a flagged issue and zero otherwise.

      For educational material linked to multiple recorded responses:

      **Equation 52 — Educational selection score**

      `Redu = Rhighest + 0.20 × min(2, n − 1)`

      where:

      - `Rhighest` is the highest contextual relevance weight.
      - `n` is the number of linked recorded responses.

      Materials without linked recorded responses receive a contextual relevance score of zero but may remain eligible on educational grounds.

      The generator prioritises the most relevant materials while maintaining diversity across focal standpoints and avoiding duplicate recommendations.

      The selection of philosophers, arguments, and thought experiments is therefore deterministic and based on explicitly encoded editorial relationships.

      It is not generated dynamically by an artificial intelligence model.

      ### 36. Technical implementation

      Mindstance is implemented using native JavaScript and modular ECMAScript files.

      Its principal software components are:

      | Component | Function |
      | --- | --- |
      | Mindstance Adaptive Engine | Adaptive question selection and routing |
      | Mindstance Outcome Engine | Evidence aggregation and philosophical attribution |
      | Mindstance Position Map Engine | Geometric projection and uncertainty estimation |
      | Mindstance Report Generator | Structured philosophical and educational reporting |
      | Inference Database | Question bank and philosophical compatibility data |
      | Geometric Direction Matrix | Response-specific geometric projection coefficients |
      | Philosophical Knowledge Base | Definitions, arguments, philosophers, and references |
      | User Interface | Questionnaire administration and result visualisation |

      The databases are implemented in structured JSON format. The interface employs HTML, CSS, and SVG.

      The modular architecture allows philosophical content, scoring rules, geometric parameters, and visual presentation to be modified independently.

      Mindstance requires no backend server, external JavaScript libraries, or external inference services.

      The assessment runs locally within the user's browser. Questionnaire responses remain in temporary runtime memory and are not persistently stored or transmitted by Mindstance.

      ### 37. Computational verification

      Version 0 has undergone initial automated computational verification.

      The implemented test suites examine:

      - Question-bank and matrix integrity.
      - Compliance with assessment budgets.
      - Prevention of duplicate question administration.
      - Conceptual prerequisite and eligibility rules.
      - Deterministic reconstruction of assessment histories.
      - Correct aggregation of overlapping evidence groups.
      - Handling of contradictory and uncertain responses.
      - Compliance with philosophical attribution criteria.
      - Preservation of unresolved theoretical distinctions.
      - Geometric projection and uncertainty calculations.
      - Knowledge-base and reference integrity.
      - Preservation of original responses in generated reports.

      The adaptive, outcome, report-generation, and geometric test suites include scripted profiles and sets of 200 seeded artificial assessment sessions.

      In the geometric projection test suite, 126 of 200 artificial sessions satisfied the criteria for generating an ontological position. The remaining 74 sessions did not contain sufficient qualifying directional evidence on both axes.

      These observations concern the computational behaviour of the implemented model under artificial response conditions.

      They do not constitute estimates of real-world philosophical distributions or evidence of empirical validity.

      The public web implementation has additionally been tested through a complete 20-question assessment, including report generation, graphical projection, and interactive result presentation.

      Computational verification establishes compliance with implemented rules. It does not establish the philosophical validity of those rules.

      ### 38. Methodological limitations

      The computational framework relies on manually operationalised philosophical commitments.

      Its principal limitations include:

      - Potential ambiguity in the interpretation of individual propositions.
      - Incomplete representation of philosophical theories.
      - Provisional compatibility coefficients.
      - Non-calibrated adaptive utility parameters.
      - Limited evidence arising from abbreviated assessment pathways.
      - The assumption that individual responses can be associated with discrete directional commitments.
      - Potential overlap between conceptual evidence groups.
      - Limited sensitivity of the predefined consistency checks.
      - The reduction of multidimensional ontological commitments to two geometric axes.
      - Absence of systematic inter-rater and external philosophical validation.

      Accordingly, numerical affinity, coverage, and uncertainty indices should be interpreted exclusively in relation to the current operational model.

      ### 39. Future validation

      Subsequent development will focus on the systematic validation and refinement of the framework.

      Proposed validation procedures include:

      - Independent philosophical review of the taxonomy.
      - Assessment of the semantic clarity and neutrality of question formulations.
      - Examination of the relationship between individual propositions and defining philosophical commitments.
      - Independent review of compatibility coefficients.
      - Evaluation of agreement between philosophical reviewers.
      - Sensitivity analyses of numerical weights and attribution thresholds.
      - Evaluation of adaptive pathways using systematically constructed philosophical profiles.
      - Comparison between algorithmic attributions and independent qualitative assessments of philosophical commitments.
      - User-based cognitive testing of question interpretation.
      - Assessment of the stability of response-derived profiles.
      - Evaluation of geometric projection coverage and uncertainty behaviour.

      These procedures are intended to improve conceptual validity, interpretative transparency, and computational robustness.

      They do not presume that philosophical commitments constitute a single measurable psychological trait.

  outputs:
    title: Philosophical profiling
    body: |
      ### Structure of the philosophical report

      Mindstance generates a multidimensional philosophical profile rather than a definitive philosophical classification.

      The report combines computationally derived outcomes with educational material retrieved from the philosophical knowledge base.

      ### Principal philosophical standpoints

      The report presents the principal supported ontological and explanatory standpoints, accompanied by concise philosophical definitions and academic references.

      When several positions are supported, the summary may present a leading supported position according to the existing outcome ranking.

      When positions remain equally ranked according to substantive attribution criteria, or when relevant conflicting theoretical contrasts remain unresolved between supported positions, the summary does not force a unique leading attribution.

      When insufficient evidence is available, a specific attribution is withheld.

      ### Ontological position map

      The ontological map provides a graphical representation of two distinct ontological commitments.

      - **Monism — Dualism / Pluralism:** the extent to which reality is understood as possessing one common fundamental ground or distinct fundamental kinds.
      - **Derivative — Fundamental Consciousness:** the extent to which consciousness is understood as arising from another ontological foundation or constituting a fundamental feature of reality.

      A point represents the directional estimate derived from the recorded responses.

      A radially faded circular region illustrates the provisional interpretative uncertainty of the geometric estimate.

      The geometric map is not used as an additional criterion for philosophical attribution.

      ### Detailed philosophical standpoints

      The report provides a more extensive overview of the ontological, explanatory, and complementary positions supported or tentatively indicated by the assessment.

      Individual positions are accompanied by definitions, diagnostic evidence, and relevant interpretative qualifications.

      ### Philosophical affinities and assessment

      Affinity and evidence coverage are presented independently for the philosophical standpoints considered by the framework.

      The report also identifies the number of administered questions, uncertain responses, flagged issues, and the corresponding consistency-screening state.

      The coexistence of high affinity and insufficient evidence coverage is explicitly permitted.

      ### Core beliefs

      Selected conceptual commitments are presented using the original questionnaire propositions and their recorded responses.

      The report does not transform uncertain responses into determinate beliefs or infer stronger philosophical propositions than those supported by the operational evidence.

      ### Philosophers to explore

      Relevant philosophical authors are identified through structured associations within the knowledge base.

      Their inclusion reflects academic relevance to the supported or exploratory positions and does not imply complete doctrinal correspondence with the respondent.

      ### Thought experiments

      Selected thought experiments and pedagogical scenarios are presented to facilitate further reflection on relevant philosophical distinctions.

      These materials provide opportunities to examine the assumptions underlying the respondent's commitments.

      They do not constitute supplementary scored questionnaire responses.

      ### Challenge your position

      This section presents counterarguments, theoretical alternatives, and unresolved philosophical questions relevant to the respondent's assessed commitments.

      Its purpose is to encourage critical scrutiny rather than reinforce existing beliefs.

      The presentation distinguishes between challenges to supported standpoints and exploratory questions concerning tentative interpretations.

      ### Further reading

      The report provides selected academic references, including philosophical literature and relevant entries from the Stanford Encyclopedia of Philosophy.

      The bibliography is generated from structured associations within the knowledge base and is tailored to the assessed philosophical positions.

      ### Interpretative limitations

      Mindstance is intended as an educational instrument for philosophical exploration, academic dissemination, and critical self-reflection.

      It is not a validated psychometric instrument, diagnostic procedure, or probability-based classification system.

      Numerical results quantify relationships between recorded responses and the current operational philosophical model.

      They should not be interpreted as measures of intelligence, philosophical competence, rationality, personality, or the objective validity of philosophical beliefs.

      Philosophical uncertainty and the absence of a determinate attribution are regarded as legitimate outcomes of the assessment.

---

{% include mindstance.html %}
