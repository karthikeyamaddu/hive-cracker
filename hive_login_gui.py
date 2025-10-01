#!/usr/bin/env python3
"""
Simple GUI for Hive Login and Token Extraction
"""

import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox
import requests
import json
import pyperclip

class HiveLoginGUI:
    def __init__(self, root):
        self.root = root
        self.root.title("🔐 Hive Login Tool")
        self.root.geometry("800x700")
        
        self.token = ""
        self.setup_ui()
    
    def setup_ui(self):
        # Main frame
        main_frame = ttk.Frame(self.root, padding="20")
        main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))
        
        # Title
        title_label = ttk.Label(main_frame, text="🔐 Hive Login Tool", font=("Arial", 16, "bold"))
        title_label.grid(row=0, column=0, columnspan=2, pady=(0, 20))
        
        # Username
        ttk.Label(main_frame, text="Username:").grid(row=1, column=0, sticky=tk.W, pady=5)
        self.username_var = tk.StringVar(value="karthikeya_mv")
        username_entry = ttk.Entry(main_frame, textvariable=self.username_var, width=40)
        username_entry.grid(row=1, column=1, sticky=(tk.W, tk.E), pady=5)
        
        # Password
        ttk.Label(main_frame, text="Password:").grid(row=2, column=0, sticky=tk.W, pady=5)
        self.password_var = tk.StringVar(value="Karthikeya@hive")
        password_entry = ttk.Entry(main_frame, textvariable=self.password_var, show="*", width=40)
        password_entry.grid(row=2, column=1, sticky=(tk.W, tk.E), pady=5)
        
        # Recaptcha
        ttk.Label(main_frame, text="Recaptcha Token:").grid(row=3, column=0, sticky=tk.W, pady=5)
        self.recaptcha_text = scrolledtext.ScrolledText(main_frame, height=4, width=60)
        self.recaptcha_text.grid(row=3, column=1, sticky=(tk.W, tk.E), pady=5)
        self.recaptcha_text.insert("1.0", "HFbXoxfgMXOAt3M3kEQ1AVQhJCJgU0RHtHFyJhJSVgHjU0OCJLHENbNycvUSARLDhAPHAUCQlCRE8IXHBOaVEkHnN1PUU_Zk0ucG0xU0s_S3wqeEFxSHs2XSBgZR5CalcfR1ImEn9peAk9KSp6U2o5UzwtMFZFRFoXZzwnEn4-d34GbC4nCQlCCQUzJAU0RCQFTnd2Jl9hHDAyOTJcbTFLNSVxAXk5")
        
        # Buttons frame
        button_frame = ttk.Frame(main_frame)
        button_frame.grid(row=4, column=0, columnspan=2, pady=20)
        
        # Login button
        self.login_btn = ttk.Button(button_frame, text="🚀 Login to Hive", command=self.perform_login)
        self.login_btn.pack(side=tk.LEFT, padx=5)
        
        # Copy token button
        self.copy_btn = ttk.Button(button_frame, text="📋 Copy Bearer Token", command=self.copy_token, state="disabled")
        self.copy_btn.pack(side=tk.LEFT, padx=5)
        
        # Clear button
        clear_btn = ttk.Button(button_frame, text="🗑️ Clear Results", command=self.clear_results)
        clear_btn.pack(side=tk.LEFT, padx=5)
        
        # Status label
        self.status_var = tk.StringVar(value="Ready to login...")
        self.status_label = ttk.Label(main_frame, textvariable=self.status_var, font=("Arial", 10))
        self.status_label.grid(row=5, column=0, columnspan=2, pady=10)
        
        # Request details
        ttk.Label(main_frame, text="📡 Request Details:", font=("Arial", 12, "bold")).grid(row=6, column=0, columnspan=2, sticky=tk.W, pady=(20, 5))
        self.request_text = scrolledtext.ScrolledText(main_frame, height=8, width=80)
        self.request_text.grid(row=7, column=0, columnspan=2, sticky=(tk.W, tk.E), pady=5)
        
        # Response details
        ttk.Label(main_frame, text="📥 Response Details:", font=("Arial", 12, "bold")).grid(row=8, column=0, columnspan=2, sticky=tk.W, pady=(20, 5))
        self.response_text = scrolledtext.ScrolledText(main_frame, height=8, width=80)
        self.response_text.grid(row=9, column=0, columnspan=2, sticky=(tk.W, tk.E), pady=5)
        
        # Token display
        ttk.Label(main_frame, text="🔑 Bearer Token:", font=("Arial", 12, "bold")).grid(row=10, column=0, columnspan=2, sticky=tk.W, pady=(20, 5))
        self.token_text = scrolledtext.ScrolledText(main_frame, height=3, width=80)
        self.token_text.grid(row=11, column=0, columnspan=2, sticky=(tk.W, tk.E), pady=5)
        
        # Configure grid weights
        main_frame.columnconfigure(1, weight=1)
        self.root.columnconfigure(0, weight=1)
        self.root.rowconfigure(0, weight=1)
    
    def perform_login(self):
        """Perform the login request"""
        username = self.username_var.get()
        password = self.password_var.get()
        recaptcha = self.recaptcha_text.get("1.0", tk.END).strip()
        
        if not username or not password or not recaptcha:
            messagebox.showerror("Error", "Please fill in all fields")
            return
        
        # Disable login button
        self.login_btn.config(state="disabled", text="⏳ Logging in...")
        self.status_var.set("Sending login request...")
        
        # Prepare request data
        request_data = {
            "username": username,
            "password": password,
            "confirmNewSession": False,
            "recaptcha": recaptcha
        }
        
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Origin": "https://hive.smartinterviews.in",
            "Referer": "https://hive.smartinterviews.in/login"
        }
        
        # Display request details
        request_details = f"""URL: https://hive.smartinterviews.in/api/user/login
Method: POST
Headers:
{json.dumps(headers, indent=2)}

Body:
{json.dumps(request_data, indent=2)}"""
        
        self.request_text.delete("1.0", tk.END)
        self.request_text.insert("1.0", request_details)
        
        try:
            # Make the request
            response = requests.post(
                "https://hive.smartinterviews.in/api/user/login",
                headers=headers,
                json=request_data,
                timeout=30
            )
            
            # Display response details
            response_details = f"""Status: {response.status_code} {response.reason}
Response Headers:
{json.dumps(dict(response.headers), indent=2)}

Response Body:
{json.dumps(response.json(), indent=2)}"""
            
            self.response_text.delete("1.0", tk.END)
            self.response_text.insert("1.0", response_details)
            
            # Check if login was successful
            if response.ok:
                response_data = response.json()
                if response_data.get("status") and response_data.get("data", {}).get("token"):
                    self.token = response_data["data"]["token"]
                    self.token_text.delete("1.0", tk.END)
                    self.token_text.insert("1.0", f"Token {self.token}")
                    
                    self.status_var.set("✅ Login successful! Token extracted.")
                    self.copy_btn.config(state="normal")
                    messagebox.showinfo("Success", "Login successful! Bearer token extracted.")
                else:
                    self.status_var.set(f"❌ Login failed: {response_data.get('message', 'Unknown error')}")
                    messagebox.showerror("Login Failed", response_data.get('message', 'Unknown error'))
            else:
                self.status_var.set(f"❌ HTTP Error: {response.status_code}")
                messagebox.showerror("HTTP Error", f"Request failed with status {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            error_msg = f"Network error: {str(e)}"
            self.response_text.delete("1.0", tk.END)
            self.response_text.insert("1.0", error_msg)
            self.status_var.set(f"❌ {error_msg}")
            messagebox.showerror("Network Error", error_msg)
        
        # Re-enable login button
        self.login_btn.config(state="normal", text="🚀 Login to Hive")
    
    def copy_token(self):
        """Copy the bearer token to clipboard"""
        if self.token:
            try:
                pyperclip.copy(f"Token {self.token}")
                self.status_var.set("✅ Bearer token copied to clipboard!")
                messagebox.showinfo("Copied", "Bearer token copied to clipboard!")
            except Exception as e:
                # Fallback if pyperclip fails
                self.root.clipboard_clear()
                self.root.clipboard_append(f"Token {self.token}")
                self.status_var.set("✅ Bearer token copied to clipboard!")
                messagebox.showinfo("Copied", "Bearer token copied to clipboard!")
    
    def clear_results(self):
        """Clear all results"""
        self.request_text.delete("1.0", tk.END)
        self.response_text.delete("1.0", tk.END)
        self.token_text.delete("1.0", tk.END)
        self.token = ""
        self.copy_btn.config(state="disabled")
        self.status_var.set("Ready to login...")

def main():
    root = tk.Tk()
    app = HiveLoginGUI(root)
    root.mainloop()

if __name__ == "__main__":
    main()