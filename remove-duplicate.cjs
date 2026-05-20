const fs = require('fs');
const content = fs.readFileSync('client/src/components/SalonSetupWizard.tsx', 'utf8');

const regex = /  const saveSalonMutation = useMutation\(\{[\s\S]+?mutationFn: async \(data: z\.infer<typeof step1Schema>\) => \{[\s\S]*?\}\);\r?\n/g;

const matches = content.match(regex);
if (matches && matches.length > 0) {
  const updated = content.replace(matches[0], '');
  fs.writeFileSync('client/src/components/SalonSetupWizard.tsx', updated);
  console.log("Successfully removed duplicate mutation");
} else {
  console.log("Could not find mutation with improved regex either");
}
