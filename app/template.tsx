"use client";

import React from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 flex-col min-h-0">{children}</div>;
}
