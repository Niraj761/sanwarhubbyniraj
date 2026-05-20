const fs = require('fs');
const content = fs.readFileSync('client/src/pages/owner/dashboard.tsx', 'utf8');

const regex = /<Button\s+variant="outline"\s+onClick=\{\(\) => \{\s+if \(predefinedCategories\.length > 0\) \{\s+const promptIds = predefinedCategories\.map\(c => c\.id\);\s+addPredefinedCategoriesMutation\.mutate\(promptIds\);\s+\}\s+\}\}\s+disabled=\{predefinedCategories\.length === 0 \|\| addPredefinedCategoriesMutation\.isPending\}\s*>\s*<Tags className="h-4 w-4 mr-2" \/>\s*Import Pre-made Categories\s*<\/Button>/g;

const newStr = \
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setSelectedImportCategories(predefinedCategories.map(c => c.id));
                              setImportCategoriesDialogOpen(true);
                            }}
                            disabled={predefinedCategories.length === 0}
                          >
                            <Tags className="h-4 w-4 mr-2" />
                            Import Pre-made Categories
                          </Button>

                          <Dialog open={importCategoriesDialogOpen} onOpenChange={setImportCategoriesDialogOpen}>
                            <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Import Pre-made Categories</DialogTitle>
                                <DialogDescription>
                                  Select the categories you want to import.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                {predefinedCategories.map((category) => (
                                  <div key={category.id} className="flex items-center space-x-2">
                                    <Checkbox 
                                      id={\import-cat-\$\{category.id\}\} 
                                      checked={selectedImportCategories.includes(category.id)}
                                      onCheckedChange={(checked) => {
                                        if (checked) {
                                          setSelectedImportCategories([...selectedImportCategories, category.id]);
                                        } else {
                                          setSelectedImportCategories(selectedImportCategories.filter(id => id !== category.id));
                                        }
                                      }}
                                    />
                                    <Label htmlFor={\import-cat-\$\{category.id\}\} className="flex-1 cursor-pointer">
                                      {category.name}
                                    </Label>
                                  </div>
                                ))}
                              </div>
                              <div className="flex justify-end gap-3 mt-4">
                                <Button variant="outline" onClick={() => setImportCategoriesDialogOpen(false)}>Cancel</Button>
                                <Button 
                                  onClick={() => {
                                    addPredefinedCategoriesMutation.mutate(selectedImportCategories);
                                    setImportCategoriesDialogOpen(false);
                                  }}
                                  disabled={selectedImportCategories.length === 0 || addPredefinedCategoriesMutation.isPending}
                                >
                                  Import Selected
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>\;

const updated = content.replace(regex, newStr);
fs.writeFileSync('client/src/pages/owner/dashboard.tsx', updated);
