"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Camera, MapPin, Sparkles, Send } from 'lucide-react';
import { incidentTagSuggester } from '@/ai/flows/incident-tag-suggester';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const formSchema = z.object({
  type: z.enum(['Accident', 'Roadblock', 'Heavy Traffic', 'Hazard', 'Other']),
  description: z.string().min(10, "Please provide at least 10 characters describing the incident."),
  latitude: z.number(),
  longitude: z.number(),
});

interface ReportFormProps {
  selectedLocation: { lat: number, lng: number } | null;
  onClearLocation: () => void;
}

export default function ReportForm({ selectedLocation, onClearLocation }: ReportFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: 'Other',
      description: '',
      latitude: 0,
      longitude: 0,
    },
  });

  useEffect(() => {
    if (selectedLocation) {
      form.setValue('latitude', selectedLocation.lat);
      form.setValue('longitude', selectedLocation.lng);
    }
  }, [selectedLocation, form]);

  const handleSuggest = async () => {
    const description = form.getValues('description');
    if (description.length < 10) {
      toast({
        title: "Description too short",
        description: "Write a bit more to get better suggestions.",
        variant: "destructive"
      });
      return;
    }

    setSuggesting(true);
    try {
      const result = await incidentTagSuggester({ description });
      form.setValue('type', result.incidentType as any);
      setSuggestedTags(result.suggestedTags);
      toast({
        title: "AI Analysis Complete",
        description: `Categorized as ${result.incidentType} with suggested tags.`,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSuggesting(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        form.setValue('latitude', position.coords.latitude);
        form.setValue('longitude', position.coords.longitude);
        toast({
          title: "Location Updated",
          description: "Using your current coordinates.",
        });
      });
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (values.latitude === 0 && values.longitude === 0) {
      toast({
        title: "Location missing",
        description: "Please pick a location on the map or use 'My Location'.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      let imageUrl = "";
      if (imageFile) {
        const imageRef = ref(storage, `incidents/${Date.now()}_${imageFile.name}`);
        const uploadResult = await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(uploadResult.ref);
      }

      await addDoc(collection(db, "incidents"), {
        ...values,
        imageUrl,
        tags: suggestedTags,
        timestamp: serverTimestamp(),
      });

      toast({
        title: "Incident Reported",
        description: "Thank you for contributing to community safety.",
      });
      form.reset();
      setImageFile(null);
      setSuggestedTags([]);
      onClearLocation();
    } catch (error) {
      console.error(error);
      toast({
        title: "Submission failed",
        description: "Could not save report. Please check your connection.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0 pb-4">
        <CardTitle className="text-2xl font-headline font-bold text-primary flex items-center gap-2">
          Report Incident
          <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Textarea 
                        placeholder="What happened? (e.g., Minor fender bender blocking lane)" 
                        className="min-h-[100px] resize-none pr-10"
                        {...field}
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="absolute bottom-2 right-2 h-8 w-8 text-secondary hover:text-primary"
                        onClick={handleSuggest}
                        disabled={suggesting}
                        title="AI Tag Suggestion"
                      >
                        {suggesting ? <Loader2 className="animate-spin h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormDescription className="text-[10px]">
                    Use the magic wand for AI-powered categorization.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Incident Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Accident">Accident</SelectItem>
                      <SelectItem value="Roadblock">Roadblock</SelectItem>
                      <SelectItem value="Heavy Traffic">Heavy Traffic</SelectItem>
                      <SelectItem value="Hazard">Hazard</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {suggestedTags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {suggestedTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px] font-normal">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <FormLabel>Location</FormLabel>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full h-10 gap-2 border-secondary/20 hover:bg-secondary/10"
                  onClick={handleGetCurrentLocation}
                >
                  <MapPin className="w-4 h-4 text-primary" />
                  My Location
                </Button>
                <div className="flex-1 text-center py-2 px-3 bg-muted/50 rounded-md text-[10px] flex items-center justify-center border border-dashed border-muted-foreground/30">
                  {selectedLocation ? `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}` : "Or click map to drop pin"}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <FormLabel>Photo Evidence (Optional)</FormLabel>
              <div 
                className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${imageFile ? 'border-secondary bg-secondary/5' : 'border-muted hover:border-muted-foreground/50'}`}
                onClick={() => document.getElementById('image-upload')?.click()}
              >
                <Camera className={`w-8 h-8 ${imageFile ? 'text-secondary' : 'text-muted-foreground'}`} />
                <p className="text-xs text-muted-foreground">
                  {imageFile ? imageFile.name : 'Tap to upload or take a photo'}
                </p>
                <input 
                  id="image-upload"
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full font-headline font-bold h-12 text-lg shadow-lg" 
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2 h-5 w-5" />}
              Submit Report
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
