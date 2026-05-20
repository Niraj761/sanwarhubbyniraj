const fs = require('fs');
const content = fs.readFileSync('client/src/pages/owner/dashboard.tsx', 'utf8');

const regex = /<Button\s+variant="outline"\s+onClick=\{\(\) => \{\s+if \(predefinedServices\.length > 0\) \{\s+\/\/ By default, just import all predefined services to get them started\s+\/\/ If they want subset, they can delete the ones they don't want later\s+const servicesToAdd = predefinedServices\.map\(s => \(\{\s+predefinedServiceId: s\.id,\s+price: s\.basePrice,\s+duration: s\.estimatedDuration \|\| 30\s+\}\)\);\s+addPredefinedServicesMutation\.mutate\(servicesToAdd\);\s+\}\s+\}\}\s+disabled=\{predefinedServices\.length === 0 \|\| addPredefinedServicesMutation\.isPending\}\s*>\s*<Scissors className="h-4 w-4 mr-2" \/>\s*Import Pre-made Services\s*<\/Button>/g;

const newStr = \
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setSelectedImportServices(predefinedServices.map(s => s.id));
                              setImportServicesDialogOpen(true);
                            }}
                            disabled={predefinedServices.length === 0}
                          >
                            <Scissors className="h-4 w-4 mr-2" />
                            Import Pre-made Services
                          </Button>
                          
                          <Dialog open={importServicesDialogOpen} onOpenChange={setImportServicesDialogOpen}>
                            <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Import Pre-made Services</DialogTitle>
                                <DialogDescription>
                                  Select the services you want to import.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                {predefinedServices.map((service) => (
                                  <div key={service.id} className="flex items-center space-x-2">
                                    <Checkbox 
                                      id={\import-svc-\$\{service.id\}\} 
                                      checked={selectedImportServices.includes(service.id)}
                                      onCheckedChange={(checked) => {
                                        if (checked) {
                                          setSelectedImportServices([...selectedImportServices, service.id]);
                                        } else {
                                          setSelectedImportServices(selectedImportServices.filter(id => id !== service.id));
                                        }
                                      }}
                                    />
                                    <Label htmlFor={\import-svc-\$\{service.id\}\} className="flex-1 cursor-pointer">
                                      {service.name} <span className="text-gray-500">({service.estimatedDuration}m)</span>
                                    </Label>
                                  </div>
                                ))}
                              </div>
                              <div className="flex justify-end gap-3 mt-4">
                                <Button variant="outline" onClick={() => setImportServicesDialogOpen(false)}>Cancel</Button>
                                <Button 
                                  onClick={() => {
                                    const servicesToAdd = predefinedServices
                                      .filter((s) => selectedImportServices.includes(s.id))
                                      .map((s) => ({
                                        predefinedServiceId: s.id,
                                        price: s.basePrice,
                                        duration: s.estimatedDuration || 30
                                      }));
                                    addPredefinedServicesMutation.mutate(servicesToAdd);
                                    setImportServicesDialogOpen(false);
                                  }}
                                  disabled={selectedImportServices.length === 0 || addPredefinedServicesMutation.isPending}
                                >
                                  Import Selected
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>\;

const updated = content.replace(regex, newStr);
fs.writeFileSync('client/src/pages/owner/dashboard.tsx', updated);
