import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, ChevronRight, ChevronLeft, Check, MapPin, Loader } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@bytescale/upload-widget";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

// Validation schemas
const step1Schema = z.object({
  name: z.string().min(3, "Salon name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: z.string().min(10, "Full address is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  confirmationAmount: z.coerce.number().min(0, "Confirmation amount cannot be negative"),
  instagramId: z.string().optional(),
  facebookId: z.string().optional(),
  googleMapsLink: z.string().url("Please enter a valid URL").optional(),
});

const step2Schema = z.object({
  video: z.string().optional(),
});

const step3Schema = z.object({
  images: z.array(z.string()).optional(),
});

const step4Schema = z.object({
  categories: z.array(z.string()).min(1, "Select at least one category"),
});

const step5Schema = z.object({
  services: z.array(z.object({
    id: z.string(),
    price: z.number().min(0),
  })).min(1, "Select at least one service"),
});

const step6Schema = z.object({
  staffName: z.string().min(2, "Staff name is required"),
  staffRole: z.string().min(2, "Role is required"),
  staffPhone: z.string().min(10, "Valid phone required"),
  staffEmail: z.string().email("Valid email required"),
});

const step7Schema = z.object({
  faqs: z.array(z.object({
    question: z.string().min(5, "Question must be at least 5 characters"),
    answer: z.string().min(10, "Answer must be at least 10 characters"),
  })).min(5, "Please provide at least 5 FAQs."),
});

const step8Schema = z.object({
  // No fields, just a review step
});

interface SalonWizardProps {
  initialData?: any;
  onComplete?: () => void;
}

const predefinedFaqs = [
  { id: 'premade-1', question: 'What is your cancellation policy?', answer: 'Cancellations made at least 24 hours in advance will receive a full refund. Cancellations made within 24 hours are non-refundable.' },
  { id: 'premade-2', question: 'Do you accept walk-ins?', answer: 'Yes, we accept walk-ins based on availability. However, we highly recommend booking an appointment in advance to secure your spot.' },
  { id: 'premade-3', question: 'What payment methods do you accept?', answer: 'We accept cash, all major credit/debit cards, and UPI payments.' },
  { id: 'premade-4', question: 'Is there parking available?', answer: 'Yes, we have free parking available for our customers located just in front of the salon.' },
  { id: 'premade-5', question: 'What safety measures are you taking for COVID-19?', answer: 'We follow all local health guidelines, including regular sanitization, mandatory masks for staff, and social distancing.' },
];

export function SalonSetupWizard({ initialData, onComplete }: SalonWizardProps) {
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [promotionalVideo, setPromotionalVideo] = useState<string | undefined>(undefined);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [serviceList, setServiceList] = useState<any[]>([]);
  const [faqList, setFaqList] = useState<any[]>(initialData?.faqs || predefinedFaqs);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const { data: predefinedCategories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ["predefined-categories"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/predefined-categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
  });

  const { data: predefinedServices, isLoading: isLoadingServices } = useQuery({
    queryKey: ["predefined-services"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/predefined-services");
      if (!response.ok) throw new Error("Failed to fetch services");
      return response.json();
    },
  });

  const steps = [
    { title: "Basic Info", description: "Salon name and details" },
    { title: "Promo Video", description: "Upload a promotional video" },
    { title: "Media Gallery", description: "Showcase your salon's photos" },
    { title: "Categories", description: "Select your service categories" },
    { title: "Services", description: "Choose from pre-made services" },
    { title: "Staff", description: "Add team members" },
    { title: "FAQs", description: "Frequently Asked Questions" },
    { title: "Review", description: "Confirm all details" },
  ];

  // Step 1: Basic Info
  const step1Form = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      name: initialData?.salon?.name || "",
      description: initialData?.salon?.description || "",
      address: initialData?.salon?.address || "",
      phone: initialData?.salon?.phone || "",
      confirmationAmount: initialData?.salon?.confirmationAmount || 0,
      instagramId: initialData?.salon?.instagramId || "",
      facebookId: initialData?.salon?.facebookId || "",
      googleMapsLink: initialData?.salon?.googleMapsLink || "",
    },
  });

  // Step 2: Promotional Video
  const step2Form = useForm({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      video: promotionalVideo,
    },
  });

  // Step 3: Media Gallery
  const step3Form = useForm({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      images: uploadedImages,
    },
  });

  // Step 4: Categories
  const step4Form = useForm({
    resolver: zodResolver(step4Schema),
    defaultValues: {
      categories: selectedCategories,
    },
  });

  // Step 5: Services
  const step5Form = useForm({
    resolver: zodResolver(step5Schema),
    defaultValues: {
      services: selectedServices,
    },
  });

  // Step 6: Staff
  const step6Form = useForm({
    resolver: zodResolver(step6Schema),
    defaultValues: {
      staffName: "",
      staffRole: "",
      staffPhone: "",
      staffEmail: "",
    },
  });

  // Step 7: FAQs
  const step7Form = useForm({
    resolver: zodResolver(step7Schema),
    defaultValues: {
      faqs: faqList,
    },
  });

  // Get current location using GPS
  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      if (!navigator.geolocation) {
        toast({ title: "Geolocation not supported", variant: "destructive" });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });
          step1Form.setValue("latitude", latitude);
          step1Form.setValue("longitude", longitude);
          toast({ title: `✅ Location detected: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}` });
        },
        (error) => {
          console.error("Location error:", error);
          toast({ 
            title: "Location access denied",
            description: "Please enable location permission in your browser",
            variant: "destructive" 
          });
        }
      );
    } finally {
      setLocationLoading(false);
    }
  };

// Get presigned URL for upload
  const handleGetUploadParameters = async (file: any) => {
    const response = await apiRequest("POST", "/api/objects/upload", {
      filename: file.name,
      contentType: file.type,
    });
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
      fields: {},
    };
  };

  // Handle video upload completion
  const handleVideoUpload = (result: UploadResult) => {
    if (result.successful && result.successful.length > 0) {
      const videoUrl = result.successful[0].uploadURL;
      if (videoUrl) {
        const finalUrl = videoUrl.startsWith('https://storage.googleapis.com/')
          ? `/objects/uploads/${videoUrl.split('/').slice(4).join('/')}`
          : videoUrl;
        setPromotionalVideo(finalUrl);
        step2Form.setValue("video", finalUrl);
        toast({ title: "✅ Promotional video uploaded!" });
      }
    }
  };

  // Handle image upload completion
  const handleImageUpload = async (result: UploadResult) => {
    if (result.successful) {
      const newImages = result.successful.map(file => {
        const url = file.uploadURL;
        return url.startsWith('https://storage.googleapis.com/')
          ? `/objects/uploads/${url.split('/').slice(4).join('/')}`
          : url;
      });

      if (newImages.length > 0) {
        setUploadedImages([...uploadedImages, ...newImages]);
        step3Form.setValue("images", [...uploadedImages, ...newImages]);
        toast({ title: `✅ ${newImages.length} image(s) uploaded!` });
      }
    } else {
      toast({ title: "Upload failed", variant: "destructive" });
    }
  };

  const addStaff = (data: z.infer<typeof step6Schema>) => {
    setStaffList([
      ...staffList,
      { id: Date.now().toString(), ...data },
    ]);
    step6Form.reset();
    toast({ title: "✅ Staff member added!" });
  };

  const addService = (data: z.infer<typeof step5Schema>) => {
    // This will be handled by selection now
  };

  const addFaq = (data: z.infer<typeof step7Schema>) => {
    setFaqList([
      ...faqList,
      { id: Date.now().toString(), ...data },
    ]);
    step7Form.reset();
    toast({ title: "✅ FAQ added!" });
  };

  const nextStep = async () => {
    if (currentStep < steps.length - 1) {
      const currentForm = allForms[currentStep];
      if (currentForm) {
        const isValid = await currentForm.trigger();
        if (!isValid) {
          toast({ title: "Please fill all required fields", variant: "destructive" });
          return;
        }
      }
      // Special validation for steps without forms
      if (currentStep === 3 && selectedCategories.length === 0) {
        toast({ title: "Please select at least one category.", variant: "destructive" });
        return;
      }
      if (currentStep === 4 && serviceList.length === 0) {
        toast({ title: "Please add at least one service.", variant: "destructive" });
        return;
      }
      if (currentStep === 6 && faqList.length < 5) {
        toast({ title: "Please provide at least 5 FAQs.", variant: "destructive" });
        return;
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progressPercent = ((currentStep) / (steps.length - 1)) * 100;

  const handleToggleCategory = (categoryId: string) => {
    const newSelection = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    setSelectedCategories(newSelection);
    step4Form.setValue("categories", newSelection, { shouldValidate: true });
  };

  const handleAddService = (service: any) => {
    const defaultPrice = service.price ? service.price.toString() : "0";
    const price = prompt(`Enter price for ${service.name}:`, defaultPrice);
    if (price !== null && !isNaN(Number(price))) {
      setServiceList([...serviceList, { ...service, price: Number(price) }]);
      toast({ title: `${service.name} added!` });
    }
  };

  const handleRemoveService = (serviceId: string) => {
    setServiceList(serviceList.filter(s => s.id !== serviceId));
  };

  const allForms = [step1Form, step2Form, step3Form, step4Form, step5Form, step6Form, step7Form];

  const saveSalonMutation = useMutation({
    mutationFn: async (data: any) => {
      const endpoint = initialData?.salon?.id ? `/api/salons/${initialData.salon.id}` : "/api/salons";
      const method = initialData?.salon?.id ? "PATCH" : "POST";
      
      const response = await apiRequest(method, endpoint, data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save salon");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "✅ Salon profile saved successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/salon'] });
      if (onComplete) onComplete();
    },
    onError: (error: Error) => toast({ title: "Error saving salon", description: error.message, variant: "destructive" }),
  });

  const handleFinalSubmit = async () => {
    const basicInfo = step1Form.getValues();
    
    const salonData = {
      // Step 1
      name: basicInfo.name,
      description: basicInfo.description,
      address: basicInfo.address,
      phone: basicInfo.phone,
      confirmationAmount: basicInfo.confirmationAmount,
      instagramId: basicInfo.instagramId,
      facebookId: basicInfo.facebookId,
      googleMapsLink: basicInfo.googleMapsLink,
      latitude: location?.lat,
      longitude: location?.lng,
      // Step 2
      promotionalVideo: promotionalVideo,
      // Step 3
      gallery: uploadedImages.map(url => ({ url, title: 'Gallery Image' })),
      // Step 4
      categoryIds: selectedCategories,
      // Step 5
      services: serviceList.map(s => ({
        predefinedServiceId: s.id,
        price: s.price,
        duration: s.duration,
      })),
      // Step 6
      staff: staffList.map(s => ({
        name: s.staffName,
        role: s.staffRole,
        phone: s.staffPhone,
        email: s.staffEmail,
      })),
      // Step 7
      faqs: faqList.map(f => ({
        question: f.question,
        answer: f.answer,
      })),
    };

    saveSalonMutation.mutate(salonData);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-4 mb-6">
        <img src="/logo.png" alt="Sanwar logo" className="w-10 h-10" />
        <h1 className="text-2xl font-bold">Salon Setup Wizard</h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold">{steps[currentStep].title}</h2>
            <span className="text-sm text-gray-500">Step {currentStep + 1} of {steps.length}</span>
          </div>
          <Progress value={progressPercent} className="w-full" />
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="grid grid-cols-8 gap-2">
              {steps.map((step, index) => (
                <button
                  key={index}
                  onClick={() => index < currentStep && setCurrentStep(index)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
                    index <= currentStep
                      ? index === currentStep
                        ? "bg-blue-500 text-white shadow-md"
                        : "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}
                  disabled={index > currentStep}
                >
                  {index < currentStep ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span className="text-xs font-bold">{index + 1}</span>
                  )}
                  <span className="text-xs mt-1 text-center leading-tight">{step.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            {/* Step 1: Basic Info */}
            {currentStep === 0 && (
              <Form {...step1Form}>
                <form onSubmit={step1Form.handleSubmit(nextStep)} className="space-y-4">
                  <FormField
                    control={step1Form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Salon Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Glamour Salon & Spa"
                            className="text-lg"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>About Your Salon *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe your salon, services, and what makes you special..."
                            className="min-h-32"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Address *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Street, City, State, Zip Code"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 9876543210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="confirmationAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirmation Amount (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="instagramId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instagram ID (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="yourhandle (without @)" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="facebookId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Facebook ID (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="yourpage (without facebook.com/)" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="googleMapsLink"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Google Maps Link (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="https://maps.app.goo.gl/..." {...field} />
                        </FormControl>
                        <FormDescription>
                          Paste your Google Maps link so customers can get directions easily
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button onClick={getCurrentLocation} type="button" variant="outline" disabled={locationLoading}>
                    {locationLoading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <MapPin className="w-4 h-4 mr-2" />}
                    Get Current Location
                  </Button>
                  {location && <p className="text-sm text-green-600">Location captured: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>}
                </form>
              </Form>
            )}

            {/* Step 2: Promotional Video */}
            {currentStep === 1 && (
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2">Upload a Promotional Video</h3>
                <p className="text-gray-600 mb-6">Showcase your salon's ambiance and services. Videos can significantly boost engagement.</p>
                <ObjectUploader
                  onUploadComplete={handleVideoUpload}
                  getUploadParams={handleGetUploadParameters}
                  options={{
                    mimeTypes: ["video/mp4", "video/quicktime"],
                    maxFileCount: 1,
                    editor: { images: { crop: false } },
                  }}
                  className="w-full"
                />
                {promotionalVideo && (
                  <div className="mt-6">
                    <p className="font-semibold text-green-600">Video uploaded successfully!</p>
                    <video src={promotionalVideo} controls className="mt-2 rounded-lg w-full max-w-md mx-auto"></video>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Media Gallery */}
            {currentStep === 2 && (
              <div>
                <h3 className="text-xl font-semibold mb-2 text-center">Showcase Your Salon</h3>
                <p className="text-gray-600 mb-6 text-center">Upload photos of your work, your staff, and your salon's interior.</p>
                <ObjectUploader
                  onUploadComplete={handleImageUpload}
                  getUploadParams={handleGetUploadParameters}
                  options={{
                    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
                    maxFileCount: 10,
                    editor: { images: { crop: true, cropRatio: 4 / 3 } },
                  }}
                  className="w-full"
                />
                {uploadedImages.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-4">Uploaded Images:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {uploadedImages.map((img, index) => (
                        <img key={index} src={img} alt={`upload-${index}`} className="rounded-lg object-cover aspect-square" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Categories */}
            {currentStep === 3 && (
              <div>
                <h3 className="text-xl font-semibold mb-2 text-center">Select Service Categories</h3>
                <p className="text-gray-600 mb-6 text-center">Choose the types of services you offer. This helps customers find you.</p>
                {isLoadingCategories ? (
                  <div className="text-center">Loading categories...</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {predefinedCategories?.map((category: any) => (
                      <div
                        key={category.id}
                        onClick={() => handleToggleCategory(category.id)}
                        className={`p-4 border rounded-lg cursor-pointer transition-all text-center ${
                          selectedCategories.includes(category.id)
                            ? "bg-blue-100 border-blue-500 ring-2 ring-blue-500"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="text-3xl mx-auto mb-2">{category.icon || '✨'}</div>
                        <h4 className="font-semibold">{category.name}</h4>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Services */}
            {currentStep === 4 && (
              <div>
                <h3 className="text-xl font-semibold mb-2 text-center">Select Your Services</h3>
                <p className="text-gray-600 mb-6 text-center">Choose from our list of common services. You can set your own prices.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-4">Available Services</h4>
                    {isLoadingServices ? (
                      <div className="text-center">Loading services...</div>
                    ) : (
                      <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                        {predefinedServices?.filter(
                          (ps: any) => !serviceList.some(s => s.id === ps.id)
                        ).map((service: any) => (
                          <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                            <div>
                              <p className="font-medium">{service.name}</p>
                              <p className="text-sm text-gray-500">{service.duration} min</p>
                            </div>
                            <Button size="sm" onClick={() => handleAddService(service)}>Add</Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold mb-4">Your Service Menu ({serviceList.length})</h4>
                    {serviceList.length > 0 ? (
                      <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                        {serviceList.map((service) => (
                          <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg bg-blue-50">
                            <div>
                              <p className="font-medium">{service.name}</p>
                              <p className="text-sm text-blue-700">₹{service.price} - {service.duration} min</p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleRemoveService(service.id)}>Remove</Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-10 border-2 border-dashed rounded-lg">
                        <p>Add services from the left panel.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Staff */}
            {currentStep === 5 && (
              <div>
                <h3 className="text-xl font-semibold mb-4 text-center">Add Your Team</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <Form {...step6Form}>
                    <form onSubmit={step6Form.handleSubmit(addStaff)} className="space-y-4">
                      <FormField control={step6Form.control} name="staffName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Staff Name</FormLabel>
                          <FormControl><Input placeholder="e.g., Jane Doe" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={step6Form.control} name="staffRole" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role / Specialty</FormLabel>
                          <FormControl><Input placeholder="e.g., Senior Stylist" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={step6Form.control} name="staffPhone" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl><Input placeholder="e.g., 9876543210" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={step6Form.control} name="staffEmail" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl><Input placeholder="e.g., jane.doe@example.com" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <Button type="submit">Add Staff Member</Button>
                    </form>
                  </Form>
                  <div>
                    <h4 className="font-semibold mb-4">Your Staff ({staffList.length})</h4>
                    {staffList.length > 0 ? (
                      <div className="space-y-3">
                        {staffList.map((staff) => (
                          <div key={staff.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                            <div>
                              <p className="font-medium">{staff.staffName}</p>
                              <p className="text-sm text-gray-600">{staff.staffRole}</p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => setStaffList(staffList.filter(s => s.id !== staff.id))}>Remove</Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-10 border-2 border-dashed rounded-lg">
                        <p>Add your staff members using the form.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 7: FAQs */}
            {currentStep === 6 && (
              <div>
                <h3 className="text-xl font-semibold mb-4 text-center">Frequently Asked Questions</h3>
                <p className="text-gray-600 mb-6 text-center">We've added 5 common FAQs to get you started. You can edit them or add your own.</p>
                <div className="space-y-4">
                  {faqList.map((faq, index) => (
                    <div key={faq.id || index} className="p-4 border rounded-lg bg-gray-50 relative">
                      <div className="space-y-2">
                        <Input
                          defaultValue={faq.question}
                          placeholder="Question"
                          className="font-medium bg-white"
                          onChange={(e) => {
                            const newList = [...faqList];
                            newList[index].question = e.target.value;
                            setFaqList(newList);
                          }}
                        />
                        <Textarea
                          defaultValue={faq.answer}
                          placeholder="Answer"
                          className="bg-white"
                          onChange={(e) => {
                            const newList = [...faqList];
                            newList[index].answer = e.target.value;
                            setFaqList(newList);
                          }}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 text-red-500 hover:bg-red-100"
                        onClick={() => setFaqList(faqList.filter((_, i) => i !== index))}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <Button
                    onClick={() => setFaqList([...faqList, { id: `new-${Date.now()}`, question: '', answer: '' }])}
                  >
                    Add Another FAQ
                  </Button>
                </div>
              </div>
            )}

            {/* Step 8: Review */}
            {currentStep === 7 && (
              <div className="space-y-8">
                <h3 className="text-2xl font-bold text-center">Review Your Salon Profile</h3>
                {/* Basic Info */}
                <div>
                  <h4 className="text-lg font-semibold border-b pb-2 mb-4">Basic Information</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <p><strong>Name:</strong> {step1Form.getValues().name}</p>
                    <p><strong>Phone:</strong> {step1Form.getValues().phone}</p>
                    <p className="col-span-2"><strong>Address:</strong> {step1Form.getValues().address}</p>
                    <p className="col-span-2"><strong>Description:</strong> {step1Form.getValues().description}</p>
                  </div>
                </div>
                {/* Categories */}
                <div>
                  <h4 className="text-lg font-semibold border-b pb-2 mb-4">Categories ({selectedCategories.length})</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCategories.map(catId => {
                      const category = predefinedCategories?.find((c: any) => c.id === catId);
                      return <Badge key={catId} variant="secondary">{category?.name || 'Category'}</Badge>;
                    })}
                  </div>
                </div>
                {/* Services */}
                <div>
                  <h4 className="text-lg font-semibold border-b pb-2 mb-4">Services ({serviceList.length})</h4>
                  <ul className="list-disc list-inside">
                    {serviceList.map(service => <li key={service.id}>{service.name} - ₹{service.price}</li>)}
                  </ul>
                </div>
                {/* Staff */}
                <div>
                  <h4 className="text-lg font-semibold border-b pb-2 mb-4">Staff ({staffList.length})</h4>
                  <ul className="list-disc list-inside">
                    {staffList.map(staff => <li key={staff.id}>{staff.staffName} ({staff.staffRole})</li>)}
                  </ul>
                </div>
                {/* FAQs */}
                <div>
                  <h4 className="text-lg font-semibold border-b pb-2 mb-4">FAQs ({faqList.length})</h4>
                  <ul className="list-disc list-inside">
                    {faqList.map(faq => <li key={faq.id}>{faq.question}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t flex justify-between items-center">
            <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            {currentStep < steps.length - 1 ? (
              <Button onClick={nextStep}>
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleFinalSubmit} disabled={saveSalonMutation.isPending}>
                {saveSalonMutation.isPending ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Submit & Finish
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
