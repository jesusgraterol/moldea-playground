# Stock control

Stock counts crates, never divider slots. For each line compare the requested crates to the remaining balance of that product. Equality is sufficient. Report every shortage as the positive difference between requested and remaining crates.

Reserve exactly the booked quantities once. A hold cannot consume any line, including available lines in an otherwise short order. Purchasing only receives stock exceptions from this shift. Reject an empty purchasing brief before calling the model.
