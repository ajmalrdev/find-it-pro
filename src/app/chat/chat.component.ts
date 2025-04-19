import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Firestore, collection, query, where, orderBy, getDocs, onSnapshot, addDoc } from '@angular/fire/firestore';

interface User {
  id: string;
  name: string;
  status: string;
  lastMessage: string;
}

interface Message {
  sender: any;
  receiver: any ;
  text: any;
  timestamp: number;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('chatMessages') chatMessagesContainer!: ElementRef; // Auto-scroll to bottom
  
  users: User[] = []; // Only users who have chatted
  messages: Message[] = [];
  selectedUser: User | null = null;
  newMessage: string = '';
  currentUser: User = { id: 'user_1', name: 'You', status: 'Online', lastMessage: '' };

  constructor(private firestore: Firestore) {}

  async loadMessagedUsers() {
    const messagesCollection = collection(this.firestore, 'messages');

    // Query messages where the current user is either sender or receiver
    const sentMessagesQuery = query(messagesCollection, where('sender', '==', this.currentUser.id));
    const receivedMessagesQuery = query(messagesCollection, where('receiver', '==', this.currentUser.id));

    const sentSnapshot = await getDocs(sentMessagesQuery);
    const receivedSnapshot = await getDocs(receivedMessagesQuery);

    let messagedUserIds = new Set<string>();

    // sentSnapshot.forEach((doc) => messagedUserIds.add(doc.data()['receiver']));
    // receivedSnapshot.forEach((doc) => messagedUserIds.add(doc.data()['sender']));

    if (messagedUserIds.size > 0) {
      const usersCollection = collection(this.firestore, 'users');
      const usersSnapshot = await getDocs(usersCollection);

      this.users = usersSnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() } as User))
        .filter((user) => messagedUserIds.has(user.id));
    }
  }

  selectUser(user: User) {
    this.selectedUser = user;
    this.messages = [];

    const messagesCollection = collection(this.firestore, 'messages');
    const messagesQuery = query(
      messagesCollection,
      where('sender', 'in', [this.currentUser.id, user.id]),
      where('receiver', 'in', [this.currentUser.id, user.id]),
      orderBy('timestamp')
    );

    // Listen for real-time updates
    onSnapshot(messagesQuery, (snapshot) => {
      this.messages = snapshot.docs.map((doc) => doc.data() as Message);
      this.scrollToBottom(); // Scroll down when new messages arrive
    });
  }

  async sendMessage() {
    if (!this.newMessage.trim() || !this.selectedUser) return;

    const messagesCollection = collection(this.firestore, 'messages');

    await addDoc(messagesCollection, {
      sender: this.currentUser.id,
      receiver: this.selectedUser.id,
      text: this.newMessage,
      timestamp: Date.now()
    });

    this.newMessage = '';
  }

  ngOnInit(): void {
    // this.loadMessagedUsers();
  }

  // Auto-scroll to bottom
  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom() {
    try {
      this.chatMessagesContainer.nativeElement.scrollTop = this.chatMessagesContainer.nativeElement.scrollHeight;
    } catch (err) { }
  }
}
