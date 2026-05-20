const fs = require('fs');
let content = fs.readFileSync('client/src/components/SalonSetupWizard.tsx', 'utf8');

const regex = /import \{ apiRequest \} from "\@\/lib\/request";/;

content = content.replace(regex, 'import { apiRequest } from "@/lib/queryClient";');
fs.writeFileSync('client/src/components/SalonSetupWizard.tsx', content);
