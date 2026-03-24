import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Time "mo:core/Time";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile System
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Types
  type BlogPostId = Nat;
  type StudyMaterialId = Nat;
  type QuizQuestionId = Nat;
  type ContactSubmissionId = Nat;
  type NewsletterSubscriberId = Nat;

  type BlogPost = {
    title : Text;
    category : Text;
    tags : [Text];
    content : Text;
    thumbnail : Text;
    createdAt : Int;
    author : Text;
    isPublished : Bool;
  };

  module BlogPost {
    public func compare(post1 : BlogPost, post2 : BlogPost) : Order.Order {
      Int.compare(post2.createdAt, post1.createdAt);
    };
  };

  type StudyMaterial = {
    title : Text;
    category : Text;
    description : Text;
    fileUrl : Text;
    isFree : Bool;
    createdAt : Int;
  };

  type QuizQuestion = {
    category : Text;
    question : Text;
    options : [Text];
    correctIndex : Nat;
    explanation : Text;
  };

  type ContactSubmission = {
    name : Text;
    email : Text;
    subject : Text;
    message : Text;
    createdAt : Int;
  };

  type NewsletterSubscriber = {
    email : Text;
    createdAt : Int;
  };

  // Persistent state
  let blogPosts = Map.empty<BlogPostId, BlogPost>();
  let studyMaterials = Map.empty<StudyMaterialId, StudyMaterial>();
  let quizQuestions = Map.empty<QuizQuestionId, QuizQuestion>();
  let contactSubmissions = Map.empty<ContactSubmissionId, ContactSubmission>();
  let newsletterSubscribers = Map.empty<NewsletterSubscriberId, NewsletterSubscriber>();
  let emailToSubscriberId = Map.empty<Text, NewsletterSubscriberId>();

  var nextBlogPostId = 1;
  var nextStudyMaterialId = 1;
  var nextQuizQuestionId = 1;
  var nextContactSubmissionId = 1;
  var nextNewsletterSubscriberId = 1;

  // Public Functions (accessible to all including guests) -----------------------------------------
  public query ({ caller }) func getBlogPosts() : async [BlogPost] {
    blogPosts.values().toArray().filter(func(post) { post.isPublished }).sort();
  };

  public query ({ caller }) func getBlogPost(id : BlogPostId) : async BlogPost {
    switch (blogPosts.get(id)) {
      case (null) { Runtime.trap("Blog post not found") };
      case (?post) {
        if (not post.isPublished) { Runtime.trap("Blog post not published") };
        post;
      };
    };
  };

  public query ({ caller }) func getStudyMaterials(category : ?Text) : async [StudyMaterial] {
    studyMaterials.values().toArray().filter(
      func(material) {
        switch (category) {
          case (null) { true };
          case (?cat) { material.category == cat };
        };
      }
    );
  };

  public query ({ caller }) func getQuizQuestions(category : Text) : async [QuizQuestion] {
    quizQuestions.values().toArray().filter(
      func(q) { q.category == category }
    );
  };

  public shared ({ caller }) func submitContact(name : Text, email : Text, subject : Text, message : Text) : async () {
    // Anyone including guests can submit contact forms
    let id = nextContactSubmissionId;
    nextContactSubmissionId += 1;

    let submission : ContactSubmission = {
      name;
      email;
      subject;
      message;
      createdAt = Time.now();
    };
    contactSubmissions.add(id, submission);
  };

  public shared ({ caller }) func subscribeNewsletter(email : Text) : async () {
    // Anyone including guests can subscribe to newsletter
    switch (emailToSubscriberId.get(email)) {
      case (null) {
        let id = nextNewsletterSubscriberId;
        nextNewsletterSubscriberId += 1;

        let subscriber : NewsletterSubscriber = {
          email;
          createdAt = Time.now();
        };
        newsletterSubscribers.add(id, subscriber);
        emailToSubscriberId.add(email, id);
      };
      case (?_id) { Runtime.trap("Email already subscribed to the newsletter") };
    };
  };

  // Admin Functions (require admin role) ------------------------------------------
  public shared ({ caller }) func addBlogPost(title : Text, category : Text, tags : [Text], content : Text, thumbnail : Text, author : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add blog posts");
    };
    let id = nextBlogPostId;
    nextBlogPostId += 1;

    let post : BlogPost = {
      title;
      category;
      tags;
      content;
      thumbnail;
      createdAt = Time.now();
      author;
      isPublished = false;
    };
    blogPosts.add(id, post);
  };

  public shared ({ caller }) func updateBlogPost(id : BlogPostId, title : Text, category : Text, tags : [Text], content : Text, thumbnail : Text, isPublished : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update blog posts");
    };
    if (not blogPosts.containsKey(id)) { Runtime.trap("Blog post not found") };
    
    let existingPost = switch (blogPosts.get(id)) {
      case (null) { Runtime.trap("Blog post not found") };
      case (?post) { post };
    };
    
    let updatedPost : BlogPost = {
      title;
      category;
      tags;
      content;
      thumbnail;
      createdAt = existingPost.createdAt;
      author = existingPost.author;
      isPublished;
    };
    blogPosts.add(id, updatedPost);
  };

  public shared ({ caller }) func deleteBlogPost(id : BlogPostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete blog posts");
    };
    if (not blogPosts.containsKey(id)) { Runtime.trap("Blog post not found") };
    blogPosts.remove(id);
  };

  public shared ({ caller }) func addStudyMaterial(title : Text, category : Text, description : Text, fileUrl : Text, isFree : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add study materials");
    };
    let id = nextStudyMaterialId;
    nextStudyMaterialId += 1;

    let material : StudyMaterial = {
      title;
      category;
      description;
      fileUrl;
      isFree;
      createdAt = Time.now();
    };
    studyMaterials.add(id, material);
  };

  public shared ({ caller }) func updateStudyMaterial(id : StudyMaterialId, title : Text, category : Text, description : Text, fileUrl : Text, isFree : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update study materials");
    };
    if (not studyMaterials.containsKey(id)) { Runtime.trap("Study material not found") };
    
    let existingMaterial = switch (studyMaterials.get(id)) {
      case (null) { Runtime.trap("Study material not found") };
      case (?material) { material };
    };
    
    let updatedMaterial : StudyMaterial = {
      title;
      category;
      description;
      fileUrl;
      isFree;
      createdAt = existingMaterial.createdAt;
    };
    studyMaterials.add(id, updatedMaterial);
  };

  public shared ({ caller }) func deleteStudyMaterial(id : StudyMaterialId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete study materials");
    };
    if (not studyMaterials.containsKey(id)) { Runtime.trap("Study material not found") };
    studyMaterials.remove(id);
  };

  public shared ({ caller }) func addQuizQuestion(category : Text, question : Text, options : [Text], correctIndex : Nat, explanation : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add quiz questions");
    };
    if (options.size() != 4) { Runtime.trap("Exactly 4 options are required") };
    let id = nextQuizQuestionId;
    nextQuizQuestionId += 1;

    let quiz : QuizQuestion = {
      category;
      question;
      options;
      correctIndex;
      explanation;
    };
    quizQuestions.add(id, quiz);
  };

  public shared ({ caller }) func updateQuizQuestion(id : QuizQuestionId, category : Text, question : Text, options : [Text], correctIndex : Nat, explanation : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update quiz questions");
    };
    if (not quizQuestions.containsKey(id)) { Runtime.trap("Quiz question not found") };
    if (options.size() != 4) { Runtime.trap("Exactly 4 options are required") };
    let updatedQuiz : QuizQuestion = {
      category;
      question;
      options;
      correctIndex;
      explanation;
    };
    quizQuestions.add(id, updatedQuiz);
  };

  public shared ({ caller }) func deleteQuizQuestion(id : QuizQuestionId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete quiz questions");
    };
    if (not quizQuestions.containsKey(id)) { Runtime.trap("Quiz question not found") };
    quizQuestions.remove(id);
  };

  public query ({ caller }) func getContactSubmissions() : async [ContactSubmission] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view contact submissions");
    };
    contactSubmissions.values().toArray();
  };

  public query ({ caller }) func getNewsletterSubscribers() : async [NewsletterSubscriber] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view newsletter subscribers");
    };
    newsletterSubscribers.values().toArray();
  };

  // Data Seeding (for demo/testing) - Admin only --------------------------
  public shared ({ caller }) func seedData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can seed data");
    };
    if (blogPosts.isEmpty() and studyMaterials.isEmpty() and quizQuestions.isEmpty()) {
      seedBlogPosts();
      seedStudyMaterials();
      seedQuizQuestions();
    };
  };

  func seedBlogPosts() {
    let posts : [BlogPost] = [
      {
        title = "Loksewa Tips: Mastering the Computer Operator Exam";
        category = "Computer Operator";
        tags = ["Loksewa", "Computer Operator", "Exam Tips"];
        content = "This article explores effective strategies for preparing for the Loksewa Aayog Computer Operator exam, including time management, prioritizing syllabus topics, and using online resources.";
        thumbnail = "/assets/images/computer-operator.jpg";
        createdAt = Time.now();
        author = "Prakash Study Hub";
        isPublished = true;
      },
      {
        title = "General Knowledge for Nepal Government Examinations";
        category = "Government Exams";
        tags = ["General Knowledge", "Nepal", "Government Exams"];
        content = "Get a comprehensive overview of must-know General Knowledge topics for Nepal government sector job exams. Discover tips on current affairs, Nepalese history, and preparation techniques.";
        thumbnail = "/assets/images/general-knowledge.jpg";
        createdAt = Time.now();
        author = "Prakash Study Hub";
        isPublished = true;
      },
      {
        title = "Computer Fundamentals: Study Guide for Exams";
        category = "Computer";
        tags = ["Computer Fundamentals", "Study Guide", "Exam Preparation"];
        content = "A detailed guide covering essential computer fundamentals based on the Loksewa Computer Operator exam syllabus. Includes sample questions and practice tips.";
        thumbnail = "/assets/images/computer-fundamentals.jpg";
        createdAt = Time.now();
        author = "Prakash Study Hub";
        isPublished = true;
      },
      {
        title = "Unlocking Your Potential in GK";
        category = "General Knowledge";
        tags = ["General Knowledge", "Study Tips"];
        content = "Learn how to approach General Knowledge questions, retain information effectively, and improve your performance in competitive exams.";
        thumbnail = "/assets/images/gk.jpg";
        createdAt = Time.now();
        author = "Prakash Study Hub";
        isPublished = true;
      },
      {
        title = "Exam Strategies for Government Job Aspirants";
        category = "Government Exams";
        tags = ["Exam Strategies", "Government Jobs", "Nepal"];
        content = "Discover proven exam strategies and time management techniques specifically tailored for government sector job seekers in Nepal.";
        thumbnail = "/assets/images/exam-strategies.jpg";
        createdAt = Time.now();
        author = "Prakash Study Hub";
        isPublished = true;
      },
    ];

    for (post in posts.values()) {
      let id = nextBlogPostId;
      nextBlogPostId += 1;
      blogPosts.add(id, post);
    };
  };

  func seedStudyMaterials() {
    let materials : [StudyMaterial] = [
      {
        title = "Computer Fundamentals (PDF)";
        category = "Computer Operator";
        description = "A comprehensive PDF guide covering all major topics in computer fundamentals as per the Loksewa Computer Operator exam syllabus.";
        fileUrl = "/assets/materials/computer-fundamentals.pdf";
        isFree = true;
        createdAt = Time.now();
      },
      {
        title = "GK Quick Revision Notes";
        category = "General Knowledge";
        description = "Quick revision notes for important General Knowledge topics. Ideal for last-minute exam preparation.";
        fileUrl = "/assets/materials/gk-quick-notes.pdf";
        isFree = true;
        createdAt = Time.now();
      },
      {
        title = "General Knowledge Questions Bank";
        category = "Government Exams";
        description = "A comprehensive bank of General Knowledge questions for government job exam preparation in Nepal.";
        fileUrl = "/assets/materials/gk-questions-bank.pdf";
        isFree = true;
        createdAt = Time.now();
      },
      {
        title = "Loksewa Computer Operator Practice Papers";
        category = "Computer Operator";
        description = "Practice papers based on the actual Loksewa Computer Operator exam format. Includes answer keys.";
        fileUrl = "/assets/materials/computer-operator-practice-papers.pdf";
        isFree = false;
        createdAt = Time.now();
      },
      {
        title = "Nepal GK: 1000+ Important Questions";
        category = "General Knowledge";
        description = "A collection of over 1000 important General Knowledge questions focused on Nepal context, ideal for exam preparation.";
        fileUrl = "/assets/materials/nepal-gk-1000-questions.pdf";
        isFree = false;
        createdAt = Time.now();
      },
      {
        title = "Computer Basics for Beginners";
        category = "Computer Operator";
        description = "Step-by-step guide for computer basics, suitable for beginners and Loksewa exam preparation.";
        fileUrl = "/assets/materials/computer-basics.pdf";
        isFree = true;
        createdAt = Time.now();
      },
      {
        title = "GK Short Notes: Current Affairs";
        category = "General Knowledge";
        description = "Short notes covering current affairs topics relevant to various government job exams in Nepal.";
        fileUrl = "/assets/materials/gk-current-affairs.pdf";
        isFree = true;
        createdAt = Time.now();
      },
      {
        title = "Nepal Sarkari Exam Syllabus (PDF)";
        category = "Government Exams";
        description = "PDF document outlining the syllabus for Nepalese government job exams. Essential resource for focused exam preparation.";
        fileUrl = "/assets/materials/nepal-sarkari-exam-syllabus.pdf";
        isFree = true;
        createdAt = Time.now();
      },
    ];

    for (material in materials.values()) {
      let id = nextStudyMaterialId;
      nextStudyMaterialId += 1;
      studyMaterials.add(id, material);
    };
  };

  func seedQuizQuestions() {
    let questions : [QuizQuestion] = [
      {
        category = "GK";
        question = "What is the capital city of Nepal?";
        options = ["Kathmandu", "Pokhara", "Bhaktapur", "Butwal"];
        correctIndex = 0;
        explanation = "Kathmandu is the capital city of Nepal.";
      },
      {
        category = "Computer";
        question = "Which storage device is non-volatile?";
        options = ["RAM", "Hard Disk", "Cache", "Registers"];
        correctIndex = 1;
        explanation = "Hard disk is a non-volatile storage device.";
      },
      {
        category = "Government Exams";
        question = "Who is the current President of Nepal (2024)?";
        options = ["Kalyan Chaudhary", "Gyanendra Shah", "Parmar Gill", "Ram Chandra Poudel"];
        correctIndex = 3;
        explanation = "Ram Chandra Poudel is the current President of Nepal as of 2024.";
      },
      {
        category = "GK";
        question = "What is the national flower of Nepal?";
        options = ["Rhododendron", "Lotus", "Sunflower", "Rose"];
        correctIndex = 0;
        explanation = "Rhododendron (Lali Gurans) is the national flower of Nepal.";
      },
      {
        category = "Computer";
        question = "What does CPU stand for in computers?";
        options = ["Central Program Unit", "Control Processing Unit", "Central Processing Unit", "Computer Protocol Unit"];
        correctIndex = 2;
        explanation = "CPU stands for Central Processing Unit.";
      },
      {
        category = "Government Exams";
        question = "What is the full form of Loksewa in Nepal?";
        options = ["Local Service", "Public Service", "National Service", "Government Service"];
        correctIndex = 1;
        explanation = "Loksewa in Nepal means Public Service.";
      },
      {
        category = "GK";
        question = "Which river is the longest in Nepal?";
        options = ["Gandaki", "Bagmati", "Kosi", "Karnali"];
        correctIndex = 2;
        explanation = "Kosi is the longest river in Nepal.";
      },
      {
        category = "Computer";
        question = "Where is the motherboard located in a computer?";
        options = ["Monitor", "CPU", "Keyboard", "Mouse"];
        correctIndex = 1;
        explanation = "The motherboard is a component inside the CPU (Central Processing Unit).";
      },
      {
        category = "Government Exams";
        question = "Who is responsible for conducting government job exams in Nepal?";
        options = ["Ministry of Labour", "Lok Sewa Aayog", "Department of Employment", "Public Service Commission"];
        correctIndex = 1;
        explanation = "Lok Sewa Aayog is responsible for conducting government job exams.";
      },
      {
        category = "GK";
        question = "What is the official currency of Nepal?";
        options = ["Rupee", "Euro", "Dollar", "Yen"];
        correctIndex = 0;
        explanation = "Nepalese Rupee is the official currency of Nepal.";
      },
      {
        category = "Computer";
        question = "What is the main function of RAM in a computer?";
        options = ["Permanent Storage", "Temporary Workspace", "Display Images", "Control Keyboard"];
        correctIndex = 1;
        explanation = "RAM serves as temporary workspace for computer processes.";
      },
      {
        category = "Government Exams";
        question = "What is the highest administrative division in Nepal called?";
        options = ["State", "Province", "District", "Village"];
        correctIndex = 1;
        explanation = "Province is the highest administrative division in Nepal.";
      },
      {
        category = "GK";
        question = "Which mountain is not located in Nepal?";
        options = ["Mount Everest", "K2", "Kanchenjunga", "Annapurna"];
        correctIndex = 1;
        explanation = "K2 is not located in Nepal. It is in Pakistan.";
      },
      {
        category = "Computer";
        question = "What is the binary representation of the decimal number 10?";
        options = ["1001", "1010", "1100", "1000"];
        correctIndex = 1;
        explanation = "Decimal 10 in binary is 1010.";
      },
      {
        category = "Government Exams";
        question = "Who appoints the Chief Secretary of Nepal?";
        options = ["President", "Prime Minister", "Cabinet Ministers", "Parliament"];
        correctIndex = 2;
        explanation = "The Cabinet Ministers appoint the Chief Secretary of Nepal.";
      },
    ];

    for (question in questions.values()) {
      let id = nextQuizQuestionId;
      nextQuizQuestionId += 1;
      quizQuestions.add(id, question);
    };
  };
};
