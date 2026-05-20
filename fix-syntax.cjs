const fs = require('fs');
let content = fs.readFileSync('client/src/components/SalonSetupWizard.tsx', 'utf8');

const regex = /\s*if \(!response\.ok\) throw new Error\("Failed to save salon"\);\s*return response\.json\(\);\s*\},[\s\S]*?onError: \(\) => toast\(\{ title: "Error saving salon", variant: "destructive" \}\),\s*\}\);\s*/;

content = content.replace(regex, '\n\n');
fs.writeFileSync('client/src/components/SalonSetupWizard.tsx', content);
