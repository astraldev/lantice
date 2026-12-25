import type { LanguageCode } from '#shared/types/corpus.ts'

/** Short phrase to try on the home page. */
interface DemoPhrase {
  /** English phrase. */
  sourceText: string
  /** The phrase in every supported language. Words are separated by spaces. */
  translations: Record<LanguageCode, string>
}

/** The book that the phrases after the greetings come from. */
export const DEMO_STORY = {
  title: 'Little Dog',
  author: 'Val Morris',
  url: 'https://github.com/global-asp/asp-source/blob/master/en/0177_little-dog.md',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
}

/** Phrases in the order they are shown, from a greeting to a whole sentence. */
export const DEMO_PHRASES: [DemoPhrase, ...DemoPhrase[]] = [
  {
    sourceText: 'Hello',
    translations: {
      fr: 'Bonjour',
      ja: 'こんにちは',
      no: 'Hei',
      es: 'Hola',
      de: 'Hallo',
      ar: 'مرحبا',
      ru: 'Привет',
    },
  },
  {
    sourceText: 'How are you',
    translations: {
      fr: 'Comment vas-tu',
      ja: 'お元気 です か',
      no: 'Hvordan har du det',
      es: 'Cómo estás',
      de: 'Wie geht es dir',
      ar: 'كيف حالك',
      ru: 'Как дела',
    },
  },
  {
    sourceText: 'Nice to meet you',
    translations: {
      fr: 'Enchanté',
      ja: 'はじめまして',
      no: 'Hyggelig å møte deg',
      es: 'Mucho gusto',
      de: 'Freut mich',
      ar: 'تشرفت بمعرفتك',
      ru: 'Приятно познакомиться',
    },
  },
  {
    sourceText: 'Can I play with you',
    translations: {
      fr: 'Je peux jouer avec toi',
      ja: '一緒に 遊んで も いい',
      no: 'Kan jeg leke med deg',
      es: 'Puedo jugar contigo',
      de: 'Kann ich mit dir spielen',
      ar: 'هل يمكنني اللعب معك',
      ru: 'Можно мне поиграть с тобой',
    },
  },
  {
    sourceText: 'I will play with you',
    translations: {
      fr: 'Je vais jouer avec toi',
      ja: '一緒に 遊ぶ よ',
      no: 'Jeg skal leke med deg',
      es: 'Voy a jugar contigo',
      de: 'Ich spiele mit dir',
      ar: 'سألعب معك',
      ru: 'Я поиграю с тобой',
    },
  },
  {
    sourceText: 'Can I play with your ball',
    translations: {
      fr: 'Je peux jouer avec ton ballon',
      ja: 'あなた の ボール で 遊んで も いい',
      no: 'Kan jeg leke med ballen din',
      es: 'Puedo jugar con tu pelota',
      de: 'Kann ich mit deinem Ball spielen',
      ar: 'هل يمكنني اللعب بكرتك',
      ru: 'Можно мне поиграть твоим мячом',
    },
  },
  {
    sourceText: 'It is a red ball',
    translations: {
      fr: "C'est un ballon rouge",
      ja: 'それ は 赤い ボール です',
      no: 'Det er en rød ball',
      es: 'Es una pelota roja',
      de: 'Es ist ein roter Ball',
      ar: 'إنها كرة حمراء',
      ru: 'Это красный мяч',
    },
  },
  {
    sourceText: 'I will kick it to you',
    translations: {
      fr: "Je vais te l'envoyer du pied",
      ja: 'あなた に ける よ',
      no: 'Jeg skal sparke den til deg',
      es: 'Te la voy a patear',
      de: 'Ich schieße ihn zu dir',
      ar: 'سأركلها إليك',
      ru: 'Я пну его тебе',
    },
  },
  {
    sourceText: 'You can hit it back to me',
    translations: {
      fr: 'Tu peux me le renvoyer',
      ja: '私 に 打ち返して いい よ',
      no: 'Du kan slå den tilbake til meg',
      es: 'Puedes devolvérmela',
      de: 'Du kannst ihn zu mir zurückschlagen',
      ar: 'يمكنك أن تعيدها إلي',
      ru: 'Ты можешь отбить его мне',
    },
  },
  {
    sourceText: 'So the two little friends began to play',
    translations: {
      fr: 'Alors les deux petits amis se mirent à jouer',
      ja: 'そこで 小さな 二人 の 友だち は 遊び 始めました',
      no: 'Så begynte de to små vennene å leke',
      es: 'Así que los dos amiguitos empezaron a jugar',
      de: 'Also fingen die zwei kleinen Freunde an zu spielen',
      ar: 'فبدأ الصديقان الصغيران يلعبان',
      ru: 'И два маленьких друга начали играть',
    },
  },
  {
    sourceText: 'It is fun',
    translations: {
      fr: "C'est amusant",
      ja: '楽しい です',
      no: 'Det er gøy',
      es: 'Es divertido',
      de: 'Es macht Spaß',
      ar: 'هذا ممتع',
      ru: 'Это весело',
    },
  },
  {
    sourceText: 'You are a good friend',
    translations: {
      fr: 'Tu es un bon ami',
      ja: 'あなた は いい 友だち です',
      no: 'Du er en god venn',
      es: 'Eres un buen amigo',
      de: 'Du bist ein guter Freund',
      ar: 'أنت صديق جيد',
      ru: 'Ты хороший друг',
    },
  },
  {
    sourceText: 'The big red ball went over the wall',
    translations: {
      fr: 'Le grand ballon rouge passa par-dessus le mur',
      ja: '大きな 赤い ボール が 壁 を 越えました',
      no: 'Den store røde ballen fløy over muren',
      es: 'La gran pelota roja pasó por encima del muro',
      de: 'Der große rote Ball flog über die Mauer',
      ar: 'طارت الكرة الحمراء الكبيرة فوق الجدار',
      ru: 'Большой красный мяч перелетел через стену',
    },
  },
  {
    sourceText: 'Little Cat began to cry',
    translations: {
      fr: 'Petit Chat se mit à pleurer',
      ja: '小さな ネコ は 泣き 始めました',
      no: 'Lille Katt begynte å gråte',
      es: 'Gatito empezó a llorar',
      de: 'Kleine Katze fing an zu weinen',
      ar: 'بدأ القط الصغير يبكي',
      ru: 'Маленький Кот начал плакать',
    },
  },
  {
    sourceText: 'We do not have a ball to play with',
    translations: {
      fr: "Nous n'avons pas de ballon pour jouer",
      ja: '遊ぶ ボール が ありません',
      no: 'Vi har ingen ball å leke med',
      es: 'No tenemos una pelota para jugar',
      de: 'Wir haben keinen Ball zum Spielen',
      ar: 'ليس لدينا كرة نلعب بها',
      ru: 'У нас нет мяча для игры',
    },
  },
  {
    sourceText: 'I like to play with the big red ball',
    translations: {
      fr: "J'aime jouer avec le grand ballon rouge",
      ja: '大きな 赤い ボール で 遊ぶ の が 好き です',
      no: 'Jeg liker å leke med den store røde ballen',
      es: 'Me gusta jugar con la gran pelota roja',
      de: 'Ich spiele gern mit dem großen roten Ball',
      ar: 'أحب أن ألعب بالكرة الحمراء الكبيرة',
      ru: 'Я люблю играть большим красным мячом',
    },
  },
  {
    sourceText: 'I will get the ball',
    translations: {
      fr: 'Je vais chercher le ballon',
      ja: 'ボール を 取って くる よ',
      no: 'Jeg skal hente ballen',
      es: 'Voy a buscar la pelota',
      de: 'Ich hole den Ball',
      ar: 'سأحضر الكرة',
      ru: 'Я принесу мяч',
    },
  },
  {
    sourceText: 'He jumped over the wall',
    translations: {
      fr: 'Il sauta par-dessus le mur',
      ja: '彼 は 壁 を 跳び越えました',
      no: 'Han hoppet over muren',
      es: 'Saltó por encima del muro',
      de: 'Er sprang über die Mauer',
      ar: 'قفز فوق الجدار',
      ru: 'Он перепрыгнул через стену',
    },
  },
  {
    sourceText: 'Soon he was back with the ball',
    translations: {
      fr: 'Il revint bientôt avec le ballon',
      ja: 'すぐに 彼 は ボール を 持って 戻って きました',
      no: 'Snart var han tilbake med ballen',
      es: 'Pronto volvió con la pelota',
      de: 'Bald war er mit dem Ball zurück',
      ar: 'سرعان ما عاد ومعه الكرة',
      ru: 'Скоро он вернулся с мячом',
    },
  },
  {
    sourceText: 'Little Cat was happy that it was back',
    translations: {
      fr: "Petit Chat était content qu'il soit revenu",
      ja: '小さな ネコ は ボール が 戻って きて 喜びました',
      no: 'Lille Katt var glad for at den var tilbake',
      es: 'Gatito estaba contento de que hubiera vuelto',
      de: 'Kleine Katze war froh dass er wieder da war',
      ar: 'كان القط الصغير سعيدا بعودتها',
      ru: 'Маленький Кот был рад что мяч вернулся',
    },
  },
  {
    sourceText: 'The two friends played and played',
    translations: {
      fr: 'Les deux amis jouèrent et jouèrent encore',
      ja: '二人 の 友だち は 遊び 続けました',
      no: 'De to vennene lekte og lekte',
      es: 'Los dos amigos jugaron y jugaron',
      de: 'Die zwei Freunde spielten und spielten',
      ar: 'لعب الصديقان ولعبا',
      ru: 'Два друга играли и играли',
    },
  },
  {
    sourceText: 'Come to my house',
    translations: {
      fr: 'Viens chez moi',
      ja: '私 の 家 に 来て',
      no: 'Kom hjem til meg',
      es: 'Ven a mi casa',
      de: 'Komm zu mir nach Hause',
      ar: 'تعال إلى بيتي',
      ru: 'Приходи ко мне домой',
    },
  },
  {
    sourceText: 'Let us look at a picture book',
    translations: {
      fr: "Regardons un livre d'images",
      ja: '絵本 を 見ましょう',
      no: 'La oss se i en bildebok',
      es: 'Vamos a mirar un libro ilustrado',
      de: 'Lass uns ein Bilderbuch ansehen',
      ar: 'لننظر إلى كتاب مصور',
      ru: 'Давай посмотрим книжку с картинками',
    },
  },
  {
    sourceText: 'In the picture book they saw a little dog',
    translations: {
      fr: "Dans le livre d'images ils virent un petit chien",
      ja: '絵本 の 中 で 小さな 犬 を 見ました',
      no: 'I bildeboken så de en liten hund',
      es: 'En el libro ilustrado vieron un perrito',
      de: 'Im Bilderbuch sahen sie einen kleinen Hund',
      ar: 'رأيا في الكتاب المصور كلبا صغيرا',
      ru: 'В книжке с картинками они увидели маленькую собаку',
    },
  },
  {
    sourceText: 'They saw a little dog play ball with a little cat',
    translations: {
      fr: 'Ils virent un petit chien jouer au ballon avec un petit chat',
      ja: '小さな 犬 が 小さな ネコ と ボール で 遊ぶ の を 見ました',
      no: 'De så en liten hund spille ball med en liten katt',
      es: 'Vieron a un perrito jugar a la pelota con un gatito',
      de: 'Sie sahen einen kleinen Hund mit einer kleinen Katze Ball spielen',
      ar: 'رأيا كلبا صغيرا يلعب بالكرة مع قط صغير',
      ru: 'Они увидели как маленькая собака играет в мяч с маленьким котом',
    },
  },
]
