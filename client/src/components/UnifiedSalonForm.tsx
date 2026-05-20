import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Edit, Upload, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from '@uppy/core';

// Validation schemas for each section
const salonBasicSchema = z.object({
  name: z.string().min(3, "Salon name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: z.string().min(5, "Address is required"),
  phone: z.string().min(10, "Valid phone number required"),
});

const serviceSchema = z.object({
  name: z.string().min(2, "Service name is required"),
  duration: z.coerce.number().min(15, "Minimum 15 minutes"),
  price: z.coerce.number().min(100, "Price must be at least ₹100"),
  categoryId: z.string().min(1, "Category is required"),
  description: z.string().optional(),
});

const staffSchema = z.object({
  name: z.string().min(2, "Staff name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email("Valid email required"),
  role: z.string().min(2, "Role is required"),
});

const gallerySchema = z.object({
  imageUrl: z.string().url("Valid image URL required"),
  caption: z.string().optional(),
});

const faqSchema = z.object({
  question: z.string().min(5, "Question must be at least 5 characters"),
  answer: z.string().min(10, "Answer must be at least 10 characters"),
});

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  category?: { name: string };
}

interface Staff {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: string;
}

interface Gallery {
  id: string;
  imageUrl: string;
  caption?: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

interface UnifiedSalonFormProps {
  salonId: string;
  initialData?: any;
  onSave?: () => void;
}

export function UnifiedSalonForm({ salonId, initialData, onSave }: UnifiedSalonFormProps) {
  const queryClient = useQueryClient();
  const [services, setServices] = useState<Service[]>(initialData?.services || []);
  const [staff, setStaff] = useState<Staff[]>(initialData?.staff || []);
  const [gallery, setGallery] = useState<Gallery[]>(initialData?.gallery || []);
  const [faqs, setFaqs] = useState<FAQ[]>(initialData?.faqs || []);
  const [imageUploading, setImageUploading] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);

  // Basic salon form
  const basicForm = useForm({
    resolver: zodResolver(salonBasicSchema),
    defaultValues: {
      name: initialData?.salon?.name || "",
      description: initialData?.salon?.description || "",
      address: initialData?.salon?.address || "",
      phone: initialData?.salon?.phone || "",
    },
  });

  // Service form
  const serviceForm = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: editingService?.name || "",
      duration: editingService?.duration || 30,
      price: editingService?.price || 0,
      categoryId: "",
      description: "",
    },
  });

  // Staff form
  const staffForm = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      name: editingStaff?.name || "",
      phone: editingStaff?.phone || "",
      email: editingStaff?.email || "",
      role: editingStaff?.role || "",
    },
  });

  // FAQ form
  const faqForm = useForm({
    resolver: zodResolver(faqSchema),
    defaultValues: {
      question: editingFaq?.question || "",
      answer: editingFaq?.answer || "",
    },
  });

  // Gallery form
  const galleryForm = useForm({
    resolver: zodResolver(gallerySchema),
    defaultValues: {
      imageUrl: "",
      caption: "",
    },
  });

  // Mutations
  const saveSalonMutation = useMutation({
    mutationFn: async (data: z.infer<typeof salonBasicSchema>) => {
      const response = await fetch(`/api/salons/${salonId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to save salon");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Salon updated successfully!" });
      queryClient.invalidateQueries({ queryKey: ["salon", salonId] });
      onSave?.();
    },
    onError: () => toast({ title: "Error saving salon", variant: "destructive" }),
  });

  const addServiceMutation = useMutation({
    mutationFn: async (data: z.infer<typeof serviceSchema>) => {
      const endpoint = editingService
        ? `/api/services/${editingService.id}`
        : `/api/salons/${salonId}/services`;
      const method = editingService ? "PATCH" : "POST";
      
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to save service");
      return response.json();
    },
    onSuccess: (newService) => {
      if (editingService) {
        setServices(services.map(s => s.id === editingService.id ? newService : s));
        setEditingService(null);
      } else {
        setServices([...services, newService]);
      }
      serviceForm.reset();
      toast({ title: "Service saved!" });
    },
    onError: () => toast({ title: "Error saving service", variant: "destructive" }),
  });

  const addStaffMutation = useMutation({
    mutationFn: async (data: z.infer<typeof staffSchema>) => {
      const endpoint = editingStaff
        ? `/api/staff/${editingStaff.id}`
        : `/api/salons/${salonId}/staff`;
      const method = editingStaff ? "PATCH" : "POST";
      
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to save staff");
      return response.json();
    },
    onSuccess: (newStaff) => {
      if (editingStaff) {
        setStaff(staff.map(s => s.id === editingStaff.id ? newStaff : s));
        setEditingStaff(null);
      } else {
        setStaff([...staff, newStaff]);
      }
      staffForm.reset();
      toast({ title: "Staff added!" });
    },
    onError: () => toast({ title: "Error saving staff", variant: "destructive" }),
  });

  const addFaqMutation = useMutation({
    mutationFn: async (data: z.infer<typeof faqSchema>) => {
      const endpoint = editingFaq
        ? `/api/salons/${salonId}/faqs/${editingFaq.id}`
        : `/api/salons/${salonId}/faqs`;
      const method = editingFaq ? "PATCH" : "POST";
      
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to save FAQ");
      return response.json();
    },
    onSuccess: (newFaq) => {
      if (editingFaq) {
        setFaqs(faqs.map(f => f.id === editingFaq.id ? newFaq : f));
        setEditingFaq(null);
      } else {
        setFaqs([...faqs, newFaq]);
      }
      faqForm.reset();
      toast({ title: "FAQ added!" });
    },
    onError: () => toast({ title: "Error saving FAQ", variant: "destructive" }),
  });

  // Handle image uploads
  const handleGalleryImageUpload = async (result: UploadResult) => {
    setImageUploading(true);
    try {
      const uploadedFiles = result.successful || [];
      for (const file of uploadedFiles) {
        const formData = new FormData();
        formData.append("file", new File([file.data], file.name));

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (uploadResponse.ok) {
          const { url } = await uploadResponse.json();
          galleryForm.setValue("imageUrl", url);
        }
      }
    } catch (error) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setImageUploading(false);
    }
  };

  // Delete functions
  const deleteService = (id: string) => {
    setServices(services.filter(s => s.id !== id));
    toast({ title: "Service removed" });
  };

  const deleteStaff = (id: string) => {
    setStaff(staff.filter(s => s.id !== id));
    toast({ title: "Staff member removed" });
  };

  const deleteFaq = (id: string) => {
    setFaqs(faqs.filter(f => f.id !== id));
    toast({ title: "FAQ removed" });
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Salon Management Center</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="basic">📋 Basic Info</TabsTrigger>
            <TabsTrigger value="services">✂️ Services</TabsTrigger>
            <TabsTrigger value="staff">👥 Staff</TabsTrigger>
            <TabsTrigger value="gallery">🖼️ Gallery</TabsTrigger>
            <TabsTrigger value="faq">❓ FAQs</TabsTrigger>
          </TabsList>

          {/* Basic Information Tab */}
          <TabsContent value="basic" className="space-y-4">
            <Form {...basicForm}>
              <form onSubmit={basicForm.handleSubmit((data) => saveSalonMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={basicForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Salon Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter salon name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={basicForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe your salon..." {...field} className="min-h-32" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={basicForm.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input placeholder="Full address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={basicForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+91 XXXXX XXXXX" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={saveSalonMutation.isPending} className="w-full">
                  {saveSalonMutation.isPending ? "Saving..." : "Save Basic Info"}
                </Button>
              </form>
            </Form>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-4">
            <div className="space-y-4">
              <Form {...serviceForm}>
                <form onSubmit={serviceForm.handleSubmit((data) => addServiceMutation.mutate(data))} className="space-y-4 p-4 border rounded-lg bg-gray-50">
                  <h3 className="font-semibold">{editingService ? "Edit Service" : "Add New Service"}</h3>
                  
                  <FormField
                    control={serviceForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Haircut, Facial, Massage" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={serviceForm.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration (minutes)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="30" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={serviceForm.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (₹)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="500" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={serviceForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Service details..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2">
                    <Button type="submit" disabled={addServiceMutation.isPending} className="flex-1">
                      {addServiceMutation.isPending ? "Saving..." : editingService ? "Update Service" : "Add Service"}
                    </Button>
                    {editingService && (
                      <Button type="button" variant="outline" onClick={() => {
                        setEditingService(null);
                        serviceForm.reset();
                      }}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </Form>

              {/* Services List */}
              <div className="space-y-2">
                <h3 className="font-semibold">Added Services ({services.length})</h3>
                {services.length === 0 ? (
                  <p className="text-gray-500 text-sm">No services added yet</p>
                ) : (
                  <div className="space-y-2">
                    {services.map((service) => (
                      <div key={service.id} className="p-3 border rounded-lg bg-white flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold">{service.name}</p>
                          <p className="text-sm text-gray-600">{service.duration} mins • ₹{service.price}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => {
                            setEditingService(service);
                            serviceForm.reset({
                              name: service.name,
                              duration: service.duration,
                              price: service.price,
                              categoryId: "",
                            });
                          }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteService(service.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff" className="space-y-4">
            <div className="space-y-4">
              <Form {...staffForm}>
                <form onSubmit={staffForm.handleSubmit((data) => addStaffMutation.mutate(data))} className="space-y-4 p-4 border rounded-lg bg-gray-50">
                  <h3 className="font-semibold">{editingStaff ? "Edit Staff Member" : "Add New Staff"}</h3>
                  
                  <FormField
                    control={staffForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={staffForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+91 XXXXX XXXXX" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={staffForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Stylist, Therapist" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={staffForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2">
                    <Button type="submit" disabled={addStaffMutation.isPending} className="flex-1">
                      {addStaffMutation.isPending ? "Saving..." : editingStaff ? "Update Staff" : "Add Staff"}
                    </Button>
                    {editingStaff && (
                      <Button type="button" variant="outline" onClick={() => {
                        setEditingStaff(null);
                        staffForm.reset();
                      }}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </Form>

              {/* Staff List */}
              <div className="space-y-2">
                <h3 className="font-semibold">Team Members ({staff.length})</h3>
                {staff.length === 0 ? (
                  <p className="text-gray-500 text-sm">No staff added yet</p>
                ) : (
                  <div className="space-y-2">
                    {staff.map((member) => (
                      <div key={member.id} className="p-3 border rounded-lg bg-white flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold">{member.name}</p>
                          <p className="text-sm text-gray-600">{member.role}</p>
                          <p className="text-sm text-gray-500">{member.phone} • {member.email}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => {
                            setEditingStaff(member);
                            staffForm.reset({
                              name: member.name,
                              phone: member.phone,
                              email: member.email,
                              role: member.role,
                            });
                          }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteStaff(member.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery" className="space-y-4">
            <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
              <h3 className="font-semibold">Upload Salon Photos</h3>
              <ObjectUploader onUpload={handleGalleryImageUpload} disabled={imageUploading} />
              {galleryForm.watch("imageUrl") && (
                <div className="p-2 border rounded bg-white">
                  <img src={galleryForm.watch("imageUrl")} alt="preview" className="max-h-48 rounded" />
                </div>
              )}
            </div>

            {/* Gallery List */}
            <div className="grid grid-cols-2 gap-4">
              {gallery.map((item) => (
                <div key={item.id} className="relative border rounded-lg overflow-hidden group">
                  <img src={item.imageUrl} alt={item.caption} className="w-full h-40 object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button size="sm" variant="ghost" className="text-white">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setGallery(gallery.filter(g => g.id !== item.id))} className="text-white">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* FAQs Tab */}
          <TabsContent value="faq" className="space-y-4">
            <div className="space-y-4">
              <Form {...faqForm}>
                <form onSubmit={faqForm.handleSubmit((data) => addFaqMutation.mutate(data))} className="space-y-4 p-4 border rounded-lg bg-gray-50">
                  <h3 className="font-semibold">{editingFaq ? "Edit FAQ" : "Add New FAQ"}</h3>
                  
                  <FormField
                    control={faqForm.control}
                    name="question"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Question</FormLabel>
                        <FormControl>
                          <Input placeholder="What is your cancellation policy?" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={faqForm.control}
                    name="answer"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Answer</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Detailed answer..." {...field} className="min-h-24" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2">
                    <Button type="submit" disabled={addFaqMutation.isPending} className="flex-1">
                      {addFaqMutation.isPending ? "Saving..." : editingFaq ? "Update FAQ" : "Add FAQ"}
                    </Button>
                    {editingFaq && (
                      <Button type="button" variant="outline" onClick={() => {
                        setEditingFaq(null);
                        faqForm.reset();
                      }}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </Form>

              {/* FAQs List */}
              <div className="space-y-2">
                <h3 className="font-semibold">Frequently Asked Questions ({faqs.length})</h3>
                {faqs.length === 0 ? (
                  <p className="text-gray-500 text-sm">No FAQs added yet</p>
                ) : (
                  <div className="space-y-2">
                    {faqs.map((faq) => (
                      <div key={faq.id} className="p-3 border rounded-lg bg-white">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1">
                            <p className="font-semibold text-sm">{faq.question}</p>
                            <p className="text-sm text-gray-600 mt-1">{faq.answer}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" onClick={() => {
                              setEditingFaq(faq);
                              faqForm.reset({
                                question: faq.question,
                                answer: faq.answer,
                              });
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => deleteFaq(faq.id)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
