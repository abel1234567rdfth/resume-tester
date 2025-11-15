"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import Dropzone from "react-dropzone";
import Image from "next/image";
import { testResume } from "@/lib/actions";

const formSchema = z.object({
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.type === "application/pdf", {
      message: "Only PDF files are allowed",
    }),
});

export default function Home() {
  const [result, setResult] = useState<{
    score: number;
    status: "Passed" | "Failed";
  } | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { file: undefined },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const arrayBuffer = await values.file.arrayBuffer();
    const res = await testResume(arrayBuffer);
    setResult(res);
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center ">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-8 bg-white backdrop-blur-lg rounded-3xl shadow-xl p-10 w-full max-w-md"
        >
          <FormField
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Dropzone
                    accept={{ "application/pdf": [".pdf"] }}
                    onDrop={(files) => files[0] && field.onChange(files[0])}
                  >
                    {({ getRootProps, getInputProps }) => (
                      <div
                        {...getRootProps()}
                        className="h-60 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/40 hover:border-white/70 transition-colors cursor-pointer bg-black/5 backdrop-blur-sm"
                      >
                        <input {...getInputProps()} />
                        <Image
                          src="/upload.svg"
                          alt="upload"
                          width={80}
                          height={80}
                          className="mb-4"
                        />
                        <p className="text-black/70 text-center font-medium">
                          Drag & drop your file here, or click to select
                        </p>
                        <FormDescription className="text-center text-black/20 mt-2">
                          {field.value ? field.value.name : "PDF only"}
                        </FormDescription>
                      </div>
                    )}
                  </Dropzone>
                </FormControl>
                <FormMessage className="text-red-400 mt-2" />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full">
            Submit
          </Button>
          {result && (
            <div className=" flex  justify-center space-x-5 items-center mt-6 text-lg font-semibold">
              <p>Score: {result.score}</p>
              <p
                className={
                  result.status === "Passed" ? "text-green-600" : "text-red-600"
                }
              >
                {result.status === "Passed" ? "Passed" : "Failed"}
              </p>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
