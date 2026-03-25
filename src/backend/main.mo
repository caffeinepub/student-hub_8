import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type FileMetaData = {
    blobId : Storage.ExternalBlob;
    fileName : Text;
    fileType : Text;
    uploadDate : Text;
    owner : Principal;
  };

  type UserProfile = {
    name : Text;
    course : Text;
    subjects : [Text];
    filesCount : Nat;
  };

  type CommunityPost = {
    id : Text;
    author : Principal;
    authorName : Text;
    text : Text;
    blobId : ?Storage.ExternalBlob;
    timestamp : Time.Time;
    likers : [Principal];
    comments : [PostComment];
  };

  type PostComment = {
    id : Text;
    authorPrincipal : Principal;
    authorName : Text;
    text : Text;
    timestamp : Time.Time;
  };

  type DashboardSummary = {
    userFilesCount : Nat;
    recentPosts : [CommunityPost];
  };

  module CommunityPost {
    public func compare(p1 : CommunityPost, p2 : CommunityPost) : Order.Order {
      p2.id.compare(p1.id);
    };
  };

  module FileMetaData {
    public func compare(f1 : FileMetaData, f2 : FileMetaData) : Order.Order {
      f2.blobId.compare(f1.blobId);
    };
  };

  module UserProfile {
    public func compare(u1 : UserProfile, u2 : UserProfile) : Order.Order {
      u1.name.compare(u2.name);
    };
  };

  // Actors state
  let files = Map.empty<Storage.ExternalBlob, FileMetaData>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let posts = Map.empty<Text, CommunityPost>();

  // Helper functions
  func idExists(postId : Text) : Bool {
    posts.containsKey(postId);
  };

  func getInternalProfile(caller : Principal) : UserProfile {
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("You must be registered to use this app.") };
      case (?profile) { profile };
    };
  };

  // File registry
  public shared ({ caller }) func addFileMetaData(id : Storage.ExternalBlob, fileName : Text, fileType : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add file metadata");
    };
    let file : FileMetaData = {
      blobId = id;
      fileName;
      fileType;
      owner = caller;
      uploadDate = Time.now().toText();
    };
    files.add(id, file);
  };

  func getFilesArray(owner : Principal) : [(Storage.ExternalBlob, FileMetaData)] {
    files.entries().toArray().filter(
      func((_, file)) { file.owner == owner }
    );
  };

  public query ({ caller }) func getFiles() : async [FileMetaData] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view files");
    };
    getFilesArray(caller).map(func((_, file)) { file });
  };

  public query ({ caller }) func getFilesSorted() : async [FileMetaData] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view files");
    };
    getFilesArray(caller).map(func((_, file)) { file }).sort();
  };

  // Community posts
  public shared ({ caller }) func createPost(text : Text, blobId : ?Storage.ExternalBlob, postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    if (text.size() == 0) { Runtime.trap("Post cannot be empty!") };
    if (idExists(postId)) {
      Runtime.trap("This post was already created.");
    };

    let profile = getInternalProfile(caller);

    let post : CommunityPost = {
      id = postId;
      author = caller;
      authorName = profile.name;
      text;
      blobId;
      timestamp = Time.now();
      likers = [];
      comments = [];
    };
    posts.add(postId, post);
  };

  public query ({ caller }) func getAllPosts() : async [CommunityPost] {
    posts.values().toArray().sort();
  };

  public shared ({ caller }) func toggleLike(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };
    switch (posts.get(postId)) {
      case (null) { return };
      case (?post) {
        let newLikersArray = if (post.likers.find(func(liker) { liker == caller }) != null) {
          post.likers.filter(func(liker) { liker != caller });
        } else {
          post.likers.concat([caller]);
        };
        posts.add(postId, {
          id = post.id;
          author = post.author;
          authorName = post.authorName;
          text = post.text;
          blobId = post.blobId;
          timestamp = post.timestamp;
          likers = newLikersArray;
          comments = post.comments;
        });
      };
    };
  };

  public shared ({ caller }) func addComment(postId : Text, commentId : Text, authorName : Text, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };
    if (text.size() == 0) { Runtime.trap("Comment cannot be empty!") };

    let newComment : PostComment = {
      id = commentId;
      authorPrincipal = caller;
      authorName;
      text;
      timestamp = Time.now();
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        let commentsList = List.fromArray<PostComment>(post.comments);
        commentsList.add(newComment);

        posts.add(postId, {
          id = post.id;
          author = post.author;
          authorName = post.authorName;
          text = post.text;
          blobId = post.blobId;
          timestamp = post.timestamp;
          likers = post.likers;
          comments = commentsList.toArray();
        });
      };
    };
  };

  public shared ({ caller }) func updateProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getOwnProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    getInternalProfile(caller);
  };

  public query ({ caller }) func getPost(postId : Text) : async ?CommunityPost {
    posts.get(postId);
  };

  public query ({ caller }) func getDashboardSummary() : async DashboardSummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard");
    };
    let filesCount = files.entries().toArray().filter(func((_, file)) { file.owner == caller }).size();

    let recentPosts = posts.values().toArray().sort().sliceToArray(0, 3);

    {
      userFilesCount = filesCount;
      recentPosts;
    };
  };

  public shared ({ caller }) func deleteFileMetaData(blobId : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete files");
    };
    // Verify ownership
    switch (files.get(blobId)) {
      case (null) { Runtime.trap("File not found") };
      case (?file) {
        if (file.owner != caller) {
          Runtime.trap("Unauthorized: You can only delete your own files");
        };
      };
    };
    files.remove(blobId);
  };
};
