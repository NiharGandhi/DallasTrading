import { useSelector } from "react-redux";
import { IStore } from "../../../utils/models/store.model";
import { STRAPI_URL } from "../../../services/strapiService";
import { catalogue, resultPath } from "../../../services/catalogue";
import { scope } from "../../../services/geminiService";
import { normalize, Config } from "./config";
import logo from "../../../images/Dallas_logo_2.png";
import { Component, ReactNode, createRef } from "react";
import styles from "./chatbot.module.scss";
import {
  IChatbotProps,
  IChatbotStates,
  IMessage,
  COUNTRIES,
} from "./chatbot.constants";
import { getChatResponse, officeReply } from "../../../services/geminiService";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import MinimizeIcon from "@mui/icons-material/Remove";
import Replay from "@mui/icons-material/Replay";
import Expand from "@mui/icons-material/OpenInFull";
import Shrink from "@mui/icons-material/CloseFullscreen";
import SendIcon from "@mui/icons-material/Send";
import EmailIcon from "@mui/icons-material/Email";
import withRouter from "../withRouterComponent/withRouter";

const onContactPage = (props: IChatbotProps) =>
  /^\/contact-us\/?$/.test(props.router?.location.pathname || "");

type Props = IChatbotProps & {
  config: Config;
  preview?: boolean;
  whatsapp?: string;
  brand?: string;
};

class Chatbot extends Component<Props, IChatbotStates> {
  private pictures = new Map<string, string>();
  private autoTimer?: number;
  private lastProductQuestion = "";
  private welcomeTimer?: number;
  private notificationTimer?: number;

  componentWillUnmount() {
    window.clearTimeout(this.autoTimer);
    window.clearTimeout(this.welcomeTimer);
    window.clearTimeout(this.notificationTimer);
  }

  private messagesEndRef: React.RefObject<HTMLDivElement>;

  constructor(props: Props) {
    super(props);
    this.state = {
      isOpen: !!props.preview,
      expanded: false,
      isMinimized: false,
      messages: [],
      userInput: "",
      userName: "",
      userEmail: "",
      userCountry: "",
      currentStep: "welcome",
      isTyping: false,
      showInquiryForm: false,
      inquiryMessage: "",
      inquiryPhone: "",
      companyName: "",
      companyLocation: "",
      showNotification: false,
    };
    this.messagesEndRef = createRef();
    this.handleToggle = this.handleToggle.bind(this);
    this.handleMinimize = this.handleMinimize.bind(this);
    this.handleSend = this.handleSend.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
    this.handleCountrySelect = this.handleCountrySelect.bind(this);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleNameChange = this.handleNameChange.bind(this);
    this.handleEmailChange = this.handleEmailChange.bind(this);
    this.handleCountryChange = this.handleCountryChange.bind(this);
    this.handleContactHuman = this.handleContactHuman.bind(this);
    this.renderMessageWithLinks = this.renderMessageWithLinks.bind(this);
    this.handleOpenInquiryForm = this.handleOpenInquiryForm.bind(this);
    this.handleCloseInquiryForm = this.handleCloseInquiryForm.bind(this);
    this.handleInquirySubmit = this.handleInquirySubmit.bind(this);
    this.handleDismissNotification = this.handleDismissNotification.bind(this);
  }

  componentDidMount() {
    if (this.props.preview) {
      this.setState({ currentStep: "chat" });
      return;
    }
    const { auto, openDelay, tease, delay } = this.props.config;
    if (auto && window.innerWidth > 768 && !onContactPage(this.props)) {
      this.autoTimer = window.setTimeout(() => {
        if (!onContactPage(this.props)) this.setState({ isOpen: true });
      }, openDelay * 1000);
    }
    // Check if user details exist in localStorage
    const savedUserData = localStorage.getItem("dallasUserData");
    const notificationDismissed = localStorage.getItem(
      "dallasChatbotNotificationDismissed",
    );

    if (savedUserData) {
      try {
        const userData = JSON.parse(savedUserData);
        this.setState({
          userName: userData.userName || "",
          userEmail: userData.userEmail || "",
          userCountry: userData.userCountry || "",
          currentStep: "chat",
        });

        // Show welcome back message
        this.welcomeTimer = window.setTimeout(() => {
          if (this.state.messages.length) return;
          this.addBotMessage(
            this.props.config.returning.replace(
              "{name}",
              () => userData.userName,
            ),
          );
        }, 500);
      } catch (e) {
        // If parsing fails, show normal welcome
        this.showInitialWelcome();
      }
    } else {
      // First time visitor
      this.showInitialWelcome();
    }

    // Show notification on mobile devices after 3 seconds if not dismissed and chatbot is closed
    const isMobile = window.innerWidth <= 768;
    if (tease && isMobile && !this.state.isOpen && !notificationDismissed) {
      this.notificationTimer = window.setTimeout(() => {
        if (!onContactPage(this.props))
          this.setState({ showNotification: true });
      }, delay * 1000);
    }
  }

  showInitialWelcome() {
    this.addBotMessage(this.props.config.welcome);
  }

  componentDidUpdate(_prevProps: IChatbotProps, prevState: IChatbotStates) {
    if (onContactPage(this.props) && !onContactPage(_prevProps)) {
      this.setState({
        isOpen: false,
        showNotification: false,
        showInquiryForm: false,
      });
    }
    if (prevState.messages.length !== this.state.messages.length) {
      this.scrollToBottom();
    }
  }

  scrollToBottom() {
    this.messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  addBotMessage(text: string, options?: string[]) {
    const message: IMessage = {
      id: Date.now().toString(),
      text,
      sender: "bot",
      timestamp: new Date(),
      type: options ? "options" : "text",
      options,
    };

    this.setState((prev) => {
      const last = prev.messages[prev.messages.length - 1];
      if (last?.sender === "bot" && last.text === text)
        return { messages: prev.messages, isTyping: false };
      return { messages: [...prev.messages, message], isTyping: false };
    });
  }

  addUserMessage(text: string) {
    const message: IMessage = {
      id: Date.now().toString(),
      text,
      sender: "user",
      timestamp: new Date(),
      type: "text",
    };

    this.setState((prevState) => ({
      messages: [...prevState.messages, message],
      userInput: "",
    }));
  }

  simulateTyping(callback: () => void, delay: number = 1000) {
    this.setState({ isTyping: true });
    setTimeout(callback, delay);
  }

  handleToggle() {
    window.clearTimeout(this.autoTimer);
    window.clearTimeout(this.notificationTimer);
    this.setState((prevState) => ({
      isOpen: !prevState.isOpen,
      isMinimized: false,
      showNotification: false, // Hide notification when chatbot is opened
    }));
  }

  handleDismissNotification() {
    this.setState({ showNotification: false });
    // Store in localStorage so it doesn't show again
    localStorage.setItem("dallasChatbotNotificationDismissed", "true");
  }

  handleMinimize() {
    this.setState({ isMinimized: true });
  }

  handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    this.setState({ userInput: e.target.value });
  }

  handleKeyPress(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      this.handleSend();
    }
  }

  handleCountrySelect(country: string) {
    this.addUserMessage(country);
    this.setState({ userCountry: country });

    this.simulateTyping(() => {
      this.addBotMessage(
        `Perfect! Thank you ${this.state.userName}. I'm all set to assist you. How can I help you today? You can ask me about our products, brands, offices and company information.`,
      );
      this.setState({ currentStep: "chat" });
    });
  }

  handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    this.setState({ userName: e.target.value });
  }

  handleEmailChange(e: React.ChangeEvent<HTMLInputElement>) {
    this.setState({ userEmail: e.target.value });
  }

  handleCountryChange(e: React.ChangeEvent<HTMLSelectElement>) {
    this.setState({ userCountry: e.target.value });
  }

  handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { userName, userEmail, userCountry } = this.state;

    if (!userName || !userEmail || !userCountry) {
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      return;
    }

    // Save user data to localStorage
    const userData = {
      userName,
      userEmail,
      userCountry,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem("dallasUserData", JSON.stringify(userData));

    // Send email notification to appropriate office
    this.sendUserDetailsEmail(userName, userEmail, userCountry);

    this.setState({ currentStep: "chat" });
  }

  async sendUserDetailsEmail(name: string, email: string, country: string) {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/api/send-user-registration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: name,
          userEmail: email,
          userCountry: country,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Failed to send user registration email:", data.error);
      } else {
        console.log("User registration email sent successfully");
      }
    } catch (error) {
      console.error("Error sending user registration email:", error);
    }
  }

  async handleContactHuman() {
    this.addBotMessage(await officeReply());
  }

  handleOpenInquiryForm() {
    this.setState({ showInquiryForm: true });
  }

  handleCloseInquiryForm() {
    this.setState({
      showInquiryForm: false,
      inquiryMessage: "",
      inquiryPhone: "",
      companyName: "",
      companyLocation: "",
    });
  }

  async handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    const {
      userName,
      userEmail,
      userCountry,
      inquiryMessage,
      inquiryPhone,
      companyName,
      companyLocation,
    } = this.state;

    try {
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/api/send-inquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          userEmail,
          userCountry,
          inquiryPhone,
          inquiryMessage,
          companyName,
          companyLocation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Failed to send inquiry email:", data.error);
        this.addBotMessage(
          `Sorry ${userName}, there was an issue sending your inquiry. Please try contacting us directly at info@dallastrading.net or call +971 4 3635500.`,
        );
      } else {
        console.log("Inquiry email sent successfully");
        // Show success message
        this.addBotMessage(
          `Thank you ${userName}! Your inquiry has been sent to our team. We'll get back to you at ${userEmail} within 24 hours. 📧\n\nIs there anything else I can help you with?`,
        );
      }
    } catch (error) {
      console.error("Error sending inquiry email:", error);
      this.addBotMessage(
        `Sorry ${userName}, there was an issue sending your inquiry. Please try contacting us directly at info@dallastrading.net or call +971 4 3635500.`,
      );
    }

    // Close form and reset
    this.handleCloseInquiryForm();
  }

  renderMessageWithLinks(text: string): ReactNode {
    // Parse markdown-style formatting: links [text](url) and bold **text**
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)|(\*\*[^*]+\*\*)/g;
    const parts: ReactNode[] = [];
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = linkRegex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        const textBeforeMatch = text.substring(lastIndex, match.index);
        parts.push(textBeforeMatch);
      }

      if (match[1] && /^\/(?!\/)[a-zA-Z0-9%_/-]*$/.test(match[2] || "")) {
        // This is a link [text](url)
        const linkText = match[1];
        const linkPath = match[2];
        parts.push(
          <a
            key={`link-${key++}`}
            href={linkPath}
            className={
              linkPath.startsWith("/our-products/")
                ? styles.product
                : styles.messageLink
            }
            onClick={(e) => {
              e.preventDefault();
              if (this.props.preview) return;
              this.props.router?.navigate(linkPath);
              this.handleToggle();
            }}
          >
            {this.pictures.get(linkPath) && (
              <img alt="" src={this.pictures.get(linkPath)} />
            )}
            {linkText}
          </a>,
        );
      } else if (match[3]) {
        // This is bold **text**
        const boldText = match[3].substring(2, match[3].length - 2);
        parts.push(<strong key={`bold-${key++}`}>{boldText}</strong>);
      }

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  }

  renderReply(text: string) {
    const offices = text.endsWith("[Office addresses and maps](/contact-us)");
    if (
      !offices &&
      !text.includes("](/our-products/") &&
      !text.includes("\n[") && !text.startsWith("[")
    ) {
      return this.renderMessageWithLinks(text);
    }
    return (
      <span className={styles.reply}>
        {text
          .split("\n")
          .filter(Boolean)
          .map((line, i) => {
            if (offices && !line.startsWith("[")) {
              const parts = line.split(" · ");
              return (
                <span className={styles.branch} key={i}>
                  {parts.map((part, j) => {
                    const phone = /^\+?[\d ()-]{6,}$/.test(part);
                    const email = /^[\w.+-]+@[\w.-]+$/.test(part);
                    if (phone || email)
                      return (
                        <a
                          key={j}
                          href={
                            this.props.preview
                              ? "#preview"
                              : phone
                                ? "tel:" + part.replace(/[^+\d]/g, "")
                                : "mailto:" + part
                          }
                          onClick={(e) => {
                            if (this.props.preview) e.preventDefault();
                          }}
                        >
                          {part}
                        </a>
                      );
                    return j === 0 ? (
                      <strong key={j}>{part}</strong>
                    ) : (
                      <span key={j}>{part}</span>
                    );
                  })}
                </span>
              );
            }
            const product = line.match(
              /^(\[.+?\]\(\/our-products\/[^)]+\))(?: · (.+))?$/,
            );
            return (
              <span key={i}>
                {this.renderMessageWithLinks(product?.[1] || line)}
                {product?.[2] && <small>{product[2]}</small>}
              </span>
            );
          })}
      </span>
    );
  }

  async handleSend() {
    const { userInput, currentStep } = this.state;

    if (!userInput.trim() || this.state.isTyping) return;

    this.addUserMessage(userInput);

    // Handle different conversation steps
    if (currentStep === "welcome") {
      this.setState({ userName: userInput });
      this.simulateTyping(() => {
        this.addBotMessage(
          `Nice to meet you, ${userInput}! 😊 Could you please share your email address?`,
        );
        this.setState({ currentStep: "email" });
      });
    } else if (currentStep === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userInput)) {
        this.simulateTyping(() => {
          this.addBotMessage(
            "Please enter a valid email address so I can assist you better.",
          );
        }, 500);
        return;
      }

      this.setState({ userEmail: userInput });
      this.simulateTyping(() => {
        this.addBotMessage(
          "Great! And which country are you contacting us from?",
          COUNTRIES,
        );
        this.setState({ currentStep: "country" });
      });
    } else if (currentStep === "chat") {
      // Local answers with optional product ranking.
      this.setState({ isTyping: true });

      try {
        const response = await getChatResponse(
          userInput,
          this.lastProductQuestion,
          !this.props.preview,
        );
        if (response.includes("](/our-products/")) {
          for (const item of await catalogue())
            this.pictures.set(resultPath(item), item.image);
        }
        this.lastProductQuestion =
          response.includes("](/our-products/") &&
          !response.includes("[View products]")
            ? userInput
            : "";
        this.simulateTyping(() => {
          this.addBotMessage(
            response === scope ? this.props.config.fallback : response,
          );
        }, 500);
      } catch (error) {
        console.error("Error getting response:", error);
        this.simulateTyping(() => {
          this.addBotMessage(
            "I apologize, but I'm having trouble processing your request right now. Please try again or [contact our team](/contact-us).",
          );
        }, 500);
      }
    }
  }

  render(): ReactNode {
    const { config: c, preview, brand } = this.props;
    const avatar = (
      <img
        className={styles.avatar}
        src={c.logo ? STRAPI_URL + c.logo : brand || logo}
        alt=""
      />
    );
    return (
      <div
        className={preview ? styles.preview : styles.widget}
        style={
          {
            "--chat": c.color,
            "--accent": c.accent,
            "--size": this.state.expanded
              ? "620px"
              : c.large
                ? "460px"
                : "390px",
            "--side": c.left ? "auto" : "16px",
            "--other": c.left ? "16px" : "auto",
          } as React.CSSProperties
        }
      >
        {this.panel(c, avatar)}
      </div>
    );
  }

  panel(c: Config, avatar: ReactNode) {
    const {
      isOpen,
      isMinimized,
      messages,
      userInput,
      currentStep,
      isTyping,
      userName,
      userEmail,
      userCountry,
      showInquiryForm,
      inquiryMessage,
      inquiryPhone,
      companyName,
      companyLocation,
      showNotification,
    } = this.state;

    if (!isOpen) {
      return (
        <>
          <button
            className={styles.chatbotButton}
            onClick={this.handleToggle}
            aria-label="Open chat"
          >
            {c.logoBubble ? avatar : <ChatIcon />}
          </button>

          {showNotification && (
            <div className={styles.chatbotNotification}>
              <div className={styles.notificationContent}>
                <div className={styles.notificationText}>
                  <strong>{c.name}</strong>
                  <p>{c.teaser}</p>
                </div>
                <button
                  className={styles.dismissButton}
                  onClick={this.handleDismissNotification}
                  aria-label="Dismiss notification"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </>
      );
    }

    if (isMinimized) {
      return (
        <div
          className={styles.minimizedChat}
          onClick={() => this.setState({ isMinimized: false })}
        >
          <ChatIcon />
          <span>{c.name}</span>
        </div>
      );
    }

    return (
      <>
        {showInquiryForm && (
          <div
            className={styles.inquiryModal}
            onClick={this.handleCloseInquiryForm}
          >
            <div
              className={styles.inquiryModalContent}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.inquiryModalHeader}>
                <h3>Send Inquiry</h3>
                <button
                  onClick={this.handleCloseInquiryForm}
                  className={styles.closeModalButton}
                  aria-label="Close"
                >
                  <CloseIcon />
                </button>
              </div>
              <form
                onSubmit={this.handleInquirySubmit}
                className={styles.inquiryForm}
              >
                <div className={styles.formGroup}>
                  <label htmlFor="inquiryName">Full Name *</label>
                  <input
                    type="text"
                    id="inquiryName"
                    value={userName}
                    onChange={(e) =>
                      this.setState({ userName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="inquiryEmail">Email Address *</label>
                  <input
                    type="email"
                    id="inquiryEmail"
                    value={userEmail}
                    onChange={(e) =>
                      this.setState({ userEmail: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="inquiryPhone">Phone Number</label>
                  <input
                    type="tel"
                    id="inquiryPhone"
                    value={inquiryPhone}
                    onChange={(e) =>
                      this.setState({ inquiryPhone: e.target.value })
                    }
                    placeholder="+971 XX XXX XXXX"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="companyName">Company Name</label>
                  <input
                    type="text"
                    id="companyName"
                    value={companyName}
                    onChange={(e) =>
                      this.setState({ companyName: e.target.value })
                    }
                    placeholder="Your company name"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="companyLocation">Company Location</label>
                  <input
                    type="text"
                    id="companyLocation"
                    value={companyLocation}
                    onChange={(e) =>
                      this.setState({ companyLocation: e.target.value })
                    }
                    placeholder="City, Country"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="inquiryCountry">
                    Region/Branch You Want to Inquire About *
                  </label>
                  <select
                    id="inquiryCountry"
                    value={userCountry}
                    onChange={(e) =>
                      this.setState({ userCountry: e.target.value })
                    }
                    required
                  >
                    <option value="">Select region/branch</option>
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="inquiryMessage">Your Inquiry *</label>
                  <textarea
                    id="inquiryMessage"
                    value={inquiryMessage}
                    onChange={(e) =>
                      this.setState({ inquiryMessage: e.target.value })
                    }
                    placeholder="Please describe your requirements, product inquiries, or questions..."
                    rows={5}
                    required
                  />
                </div>
                <button type="submit" className={styles.submitInquiryButton}>
                  <SendIcon />
                  Send Inquiry
                </button>
              </form>
            </div>
          </div>
        )}

        <div className={styles.chatbotContainer}>
          <div className={styles.chatbotHeader}>
            <div className={styles.headerInfo}>
              {avatar}
              <div className={styles.headerText}>
                <h3>{c.name}</h3>
                <span className={styles.status}>
                  <span className={styles.onlineDot}></span> Online
                </span>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                className={styles.iconButton}
                aria-label="Restart chat"
                disabled={isTyping}
                onClick={() => {
                  window.clearTimeout(this.welcomeTimer);
                  this.lastProductQuestion = "";
                  this.setState({ messages: [], userInput: "" }, () => {
                    if (!this.props.preview) this.showInitialWelcome();
                  });
                }}
              >
                <Replay />
              </button>
              {!this.props.preview && (
                <button
                  className={styles.iconButton}
                  aria-label="Resize chat"
                  onClick={() =>
                    this.setState({ expanded: !this.state.expanded })
                  }
                >
                  {this.state.expanded ? <Shrink /> : <Expand />}
                </button>
              )}
              <button
                onClick={this.handleMinimize}
                className={styles.iconButton}
                aria-label="Minimize chat"
              >
                <MinimizeIcon />
              </button>
              <button
                onClick={this.handleToggle}
                className={styles.iconButton}
                aria-label="Close chat"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          {currentStep === "welcome" && (
            <div className={styles.userFormContainer}>
              <div className={styles.formWelcome}>
                <h3>{c.welcome}</h3>
                <p>Please share your details so we can assist you better</p>
              </div>
              <form
                className={styles.userForm}
                onSubmit={this.handleFormSubmit}
              >
                <div className={styles.formGroup}>
                  <label htmlFor="userName">Full Name *</label>
                  <input
                    type="text"
                    id="userName"
                    value={userName}
                    onChange={this.handleNameChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="userEmail">Email Address *</label>
                  <input
                    type="email"
                    id="userEmail"
                    value={userEmail}
                    onChange={this.handleEmailChange}
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="userCountry">
                    Region/Branch You Want to Inquire About *
                  </label>
                  <select
                    id="userCountry"
                    value={userCountry}
                    onChange={this.handleCountryChange}
                    required
                  >
                    <option value="">Select region/branch</option>
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className={styles.formSubmitButton}>
                  Start Chatting
                </button>
              </form>
            </div>
          )}

          {currentStep === "chat" && (
            <>
              <div className={styles.chatbotMessages}>
                {this.props.preview && (
                  <div className={styles.message + " " + styles.botMessage}>
                    <div className={styles.messageContent}>{c.welcome}</div>
                  </div>
                )}
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`${styles.message} ${
                      message.sender === "bot"
                        ? styles.botMessage
                        : styles.userMessage
                    }`}
                  >
                    <div className={styles.messageContent}>
                      <p>
                        {message.sender === "bot"
                          ? this.renderReply(message.text)
                          : message.text}
                      </p>
                      {message.options && (
                        <div className={styles.optionsContainer}>
                          {message.options.map((option, index) => (
                            <button
                              key={index}
                              className={styles.optionButton}
                              onClick={() => this.handleCountrySelect(option)}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className={styles.timestamp}>
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
                {isTyping && (
                  <div className={`${styles.message} ${styles.botMessage}`}>
                    <div className={styles.typingIndicator}>
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                )}
                {!messages.some((m) => m.sender === "user") && (
                  <div className={styles.chips}>
                    {c.suggestions
                      .split("\n")
                      .map((q) => q.trim())
                      .filter(Boolean)
                      .slice(0, 5)
                      .map((q, i) => (
                        <button
                          key={i}
                          onClick={() =>
                            this.setState({ userInput: q }, this.handleSend)
                          }
                        >
                          {q}
                        </button>
                      ))}
                  </div>
                )}
                <div ref={this.messagesEndRef} />
              </div>

              <div className={styles.chatbotFooter}>
                {this.props.whatsapp &&
                  (this.props.preview ? (
                    <span>WhatsApp ↗</span>
                  ) : (
                    <a
                      href={this.props.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp ↗
                    </a>
                  ))}
                <button
                  className={styles.contactHumanButton}
                  disabled={this.props.preview}
                  onClick={this.handleOpenInquiryForm}
                  aria-label="Send inquiry"
                >
                  <EmailIcon />
                  <span>Send Inquiry</span>
                </button>
              </div>

              <div className={styles.chatbotInput}>
                <input
                  type="text"
                  maxLength={240}
                  placeholder={c.placeholder}
                  value={userInput}
                  onChange={this.handleInputChange}
                  onKeyDown={this.handleKeyPress}
                  aria-label="Message input"
                />
                <button
                  onClick={this.handleSend}
                  className={styles.sendButton}
                  disabled={isTyping || !userInput.trim()}
                  aria-label="Send message"
                >
                  <SendIcon />
                </button>
              </div>
            </>
          )}
        </div>
      </>
    );
  }
}

export default withRouter(function Assistant(
  props: IChatbotProps & { draft?: Config },
) {
  const { settings, loader } = useSelector(
    (state: IStore) => state.siteSettings,
  );
  if (
    !props.draft &&
    (loader || /^\/editor(?:\/|$)/.test(props.router?.location.pathname || ""))
  )
    return null;
  return (
    <Chatbot
      {...props}
      config={props.draft || normalize(settings?.chatbotConfig)}
      preview={!!props.draft}
      brand={settings?.headerLogo}
      whatsapp={settings?.whatsapp}
    />
  );
});
