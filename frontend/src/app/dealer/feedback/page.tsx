"use client";

import { useState } from "react";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function DealerFeedbackPage() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">Thank you</h1>
        <p className="text-sm">Early access / launch interest recorded (demo).</p>
        <Input placeholder="Phone number" />
        <Link href="/dealer/dashboard"><Button>Dashboard</Button></Link>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-lg p-6 space-y-4">
      <h1 className="text-xl font-bold">Dealer feedback</h1>
      <p className="text-sm">Will this data change your inventory planning?</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary">Yes, significantly</Button>
        <Button size="sm" variant="secondary">Somewhat</Button>
        <Button size="sm" variant="secondary">Not much</Button>
      </div>
      <p className="text-sm">Would you recommend Prakruti to other dealers?</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary">Definitely</Button>
        <Button size="sm" variant="secondary">Maybe</Button>
        <Button size="sm" variant="secondary">Not yet</Button>
      </div>
      <Button onClick={() => setSubmitted(true)}>Submit</Button>
    </Card>
  );
}
