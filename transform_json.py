import json

input_file = "frontend/examples.json"
output_file = "frontend/examples_transformed.json"

with open(input_file, "r", encoding="utf-8") as f:
    data = json.load(f)

transformed_data = []
for item in data:
    transformed_item = {"input": item["fields"]["input"], "output": item["answer"]}
    transformed_data.append(transformed_item)

with open(output_file, "w", encoding="utf-8") as f:
    json.dump(transformed_data, f, indent=2, ensure_ascii=False)

print(f"Transformation complete! Output saved to {output_file}")
print(f"Transformed {len(transformed_data)} items")
