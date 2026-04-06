import { v4 as uuidv4 } from "uuid";

const margin = {
  top: 10,
  bottom: 10,
};

const TextProps = {
  content: undefined,
  margin,
};

const CodeBlockProps = {
  code: `def bubble_sort(arr):
  for n in range(len(arr) - 1, 0, -1):
    swapped = False
    for i in range(n):
      if arr[i] > arr[i + 1]:
        arr[i], arr[i + 1] = arr[i + 1], arr[i]
        swapped = True
        if not swapped:
          break`,
  lang: "python",
  theme: "andromeeda",
  fontSize: 14,
  borderRadius: 20,
  filename: "index.py",
  margin,
};

const ImageProps = {
  width: 30,
  height: 12.5,
  src: null,
  borderRadius: 0,
  align: "center",
  margin,
};

const PdfProps = {
  src: undefined,
  srcType: undefined,
  width: 30,
  height: 12.5,
  scale: 1,
  align: "center",
  margin,
  downloadable: false,
};

const QuizProps = {
  question: "Question",
  options: [
    { id: uuidv4(), optionTitle: "Option 1", correct: false },
    { id: uuidv4(), optionTitle: "Option 2", correct: false },
    { id: uuidv4(), optionTitle: "Option 3", correct: false },
    { id: uuidv4(), optionTitle: "Option 4", correct: true },
  ],
  margin,
};

const VideoProps = {
  width: 30,
  height: 12.5,
  src: null,
  borderRadius: 0,
  align: "center",
  margin,
};

const YtProps = {
  youtubeUrl: undefined,
  width: 30,
  height: 12.5,
  align: "center",
  borderRadius: 0,
  margin,
};

export {
  TextProps,
  CodeBlockProps,
  ImageProps,
  PdfProps,
  QuizProps,
  VideoProps,
  YtProps,
};
